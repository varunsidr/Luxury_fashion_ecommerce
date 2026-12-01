import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { inspectAdminCatalog } from './admin_security_inventory.mjs';
import { seedCatalog } from './catalog-seed.mjs';
import seedData from './products-data.js';
import { demoEmail, seedAdminFixtures } from './admin-fixtures.mjs';
import { sqlCheckout } from './integration/scenarios.mjs';

// Real PostgreSQL in memory, with no URL, network, or shared database cleanup.
// Single connection: this does not establish multi-session concurrency safety.
const db = new PGlite();
const user = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const otherUser = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const sized = '11111111-1111-4111-8111-111111111111';
const unsized = '22222222-2222-4222-8222-222222222222';
const demo = '33333333-3333-4333-8333-333333333333';
const address = { fullName: 'Fictional Tester', phone: '000', address: 'Demo', city: 'Demo', postalCode: '000' };

before(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, raw_user_meta_data jsonb DEFAULT '{}');
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS 'SELECT NULL::uuid';
    CREATE SCHEMA storage;
    CREATE TABLE storage.buckets(id text PRIMARY KEY,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    CREATE TABLE storage.objects(id uuid DEFAULT gen_random_uuid(),bucket_id text,name text);
    ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    GRANT USAGE ON SCHEMA storage TO authenticated;
    GRANT ALL ON storage.objects TO authenticated;
    CREATE POLICY legacy_storage_write ON storage.objects FOR ALL TO authenticated USING (true) WITH CHECK (true);`);
  for (const path of ['supabase_schema.sql', 'supabase_checkout_security_migration.sql', 'supabase_demo_catalog_migration.sql', 'supabase_purchase_safeguards_migration.sql', 'supabase_admin_catalog_migration.sql', 'supabase_order_lifecycle_migration.sql', 'supabase_review_workflow_migration.sql', 'supabase_restock_delivery_migration.sql']) {
    await db.exec(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
  }
});
beforeEach(async () => {
  await db.exec('TRUNCATE auth.users, public.products CASCADE');
  await db.query('INSERT INTO auth.users(id) VALUES($1),($2)', [user, otherUser]);
  await db.query(`INSERT INTO products(id,name,category,price,stock,sizes,image_url,color_options) VALUES
    ($1,'Sized','Women''s Dress',2500,3,ARRAY['S','M'],'/kadin-product-1.jpg','[{"name":"Brown"},{"name":"Black"}]'),
    ($2,'Unsized','Bags',999.50,1,'{}','/canta-5.jpg','[]'),
    ($3,'Demo','Women''s Dress',1000,2,ARRAY['M'],'/demo-products/womens-dress/01.jpg','[{"name":"Invented"}]')`, [sized, unsized, demo]);
  await db.query(`INSERT INTO product_size_stock(product_id,size,stock) VALUES($1,'S',0),($1,'M',3),($2,'M',2)`, [sized, demo]);
});
after(() => db.close());

test('staging SQL checkout helper matches the applied migration and replays per account', async () => {
  const context = { manifest: { runId: 'local-sql-contract', users: { a: user, b: otherUser } }, attempts: new Set() };
  const key = randomUUID();
  await db.query('UPDATE products SET stock=2 WHERE id=$1', [unsized]);
  const original = await sqlCheckout(context, db, unsized, 'a', key);
  const replay = await sqlCheckout(context, db, unsized, 'a', key);
  const other = await sqlCheckout(context, db, unsized, 'b', key);
  assert.equal(original.replayed, false);
  assert.deepEqual(replay, { ...original, replayed: true });
  assert.notEqual(other.order_id, original.order_id);
  assert.equal(Number(original.total), 999.5);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [unsized])).rows[0].stock, 0);
  const orders = (await db.query('SELECT user_id,shipping_address,payment_method FROM orders ORDER BY user_id')).rows;
  assert.deepEqual(orders.map(row => row.user_id), [user, otherUser]);
  assert.ok(orders.every(row => row.shipping_address.address === context.manifest.runId && row.payment_method === 'cash_on_delivery'));
  assert.equal((await db.query('SELECT id FROM order_items WHERE product_id=$1', [unsized])).rows.length, 2);
});

test('catalog seed is repeatable and preserves existing orders and sold inventory', async () => {
  const products = seedData.allProducts.filter(product => product.size_stock?.length).slice(0, 2);
  assert.equal((await seedCatalog(db, products)).inserted, 2);
  const product = (await db.query('SELECT * FROM products WHERE name=$1', [products[0].name])).rows[0];
  await checkout([{ id: product.id, quantity: 1, size: 'M' }]);
  const before = await state();
  assert.equal((await seedCatalog(db, products)).inserted, 0);
  assert.deepEqual(await state(), before);
});

test('catalog seed rolls back earlier product and copy changes when size insertion fails', async () => {
  const products = seedData.allProducts.filter(product => product.size_stock?.length).slice(0, 2);
  const before = await state();
  await db.exec(`CREATE FUNCTION fixture_fail_seed() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'SEED_SIZE_FAILURE'; END $$;
    CREATE TRIGGER fixture_fail_seed BEFORE INSERT ON product_size_stock FOR EACH ROW EXECUTE FUNCTION fixture_fail_seed();`);
  try {
    await assert.rejects(seedCatalog(db, [seedData.allProducts.find(product => !product.sizes?.length), ...products]), /SEED_SIZE_FAILURE/);
    assert.deepEqual(await state(), before);
  } finally { await db.exec('DROP TRIGGER fixture_fail_seed ON product_size_stock; DROP FUNCTION fixture_fail_seed()'); }
});

test('catalog seed repairs legacy split inserts at zero without replenishing existing sizes', async () => {
  const products = seedData.allProducts.filter(product => product.size_stock?.length).slice(0, 1);
  await seedCatalog(db, products);
  const product = (await db.query('SELECT * FROM products WHERE name=$1', [products[0].name])).rows[0];
  await db.query("DELETE FROM product_size_stock WHERE product_id=$1 AND size='S'", [product.id]);
  await stock(product.id, 'M', 1);
  assert.equal((await seedCatalog(db, products)).repaired, 1);
  assert.deepEqual((await db.query('SELECT size,stock FROM product_size_stock WHERE product_id=$1 ORDER BY size', [product.id])).rows,
    [{ size: 'L', stock: 5 }, { size: 'M', stock: 1 }, { size: 'S', stock: 0 }]);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [product.id])).rows[0].stock, 6);
});

test('admin fixtures are repeatable, preserve inventory and reject unrelated fixed IDs', async () => {
  await db.query('UPDATE auth.users SET email=$1 WHERE id=$2', [demoEmail, user]);
  await db.query("INSERT INTO products(name,category,price,stock) VALUES('Fourth fixture','Bags',500,2)");
  const inventory = (await state()).products;
  assert.deepEqual(await seedAdminFixtures(db, user), { orders: 3, reviews: 4 });
  const seeded = await state();
  assert.deepEqual(seeded.products, inventory);
  await seedAdminFixtures(db, user);
  assert.deepEqual(await state(), seeded);
  await db.query("UPDATE orders SET user_id=$1 WHERE id='a0000000-0000-4000-8000-000000000001'", [otherUser]);
  const collision = await state();
  await assert.rejects(seedAdminFixtures(db, user), /unrelated data/);
  assert.deepEqual(await state(), collision);
});

test('admin fixture failure rolls back orders, lines, reviews and profile together', async () => {
  await db.query('UPDATE auth.users SET email=$1 WHERE id=$2', [demoEmail, user]);
  await db.query("INSERT INTO products(name,category,price,stock) VALUES('Fourth fixture','Bags',500,2)");
  await db.exec(`CREATE FUNCTION fixture_fail_review_seed() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'REVIEW_SEED_FAILURE'; END $$;
    CREATE TRIGGER fixture_fail_review_seed BEFORE INSERT ON reviews FOR EACH ROW EXECUTE FUNCTION fixture_fail_review_seed();`);
  const before = await state();
  const profile = (await db.query('SELECT * FROM profiles WHERE id=$1', [user])).rows;
  try {
    await assert.rejects(seedAdminFixtures(db, user), /REVIEW_SEED_FAILURE/);
    assert.deepEqual(await state(), before);
    assert.deepEqual((await db.query('SELECT * FROM profiles WHERE id=$1', [user])).rows, profile);
  } finally { await db.exec('DROP TRIGGER fixture_fail_review_seed ON reviews; DROP FUNCTION fixture_fail_review_seed()'); }
});

test('local Docker/CI schema supports the complete catalog seed and a non-destructive repeat', async () => {
  const localDb = new PGlite();
  try {
    const schema = readFileSync(new URL('./ci_products_schema.sql', import.meta.url), 'utf8').replace('CREATE EXTENSION IF NOT EXISTS pgcrypto;', '');
    await localDb.exec(schema);
    const count = new Set(seedData.allProducts.map(product => product.name)).size;
    assert.equal((await seedCatalog(localDb, seedData.allProducts)).inserted, count);
    assert.equal((await seedCatalog(localDb, seedData.allProducts)).inserted, 0);
    assert.equal((await localDb.query('SELECT count(*)::int AS count FROM products')).rows[0].count, count);
    const invalid = await localDb.query(`SELECT id FROM products p WHERE cardinality(sizes)>0 AND stock IS DISTINCT FROM
      (SELECT coalesce(sum(stock),0) FROM product_size_stock WHERE product_id=p.id AND size=ANY(p.sizes))`);
    assert.deepEqual(invalid.rows, []);
  } finally { await localDb.close(); }
});

async function checkout(items, key = randomUUID(), customer = user, shipping = address, payment = 'card_demo') {
  const { rows } = await db.query('SELECT create_checkout_order($1,$2::jsonb,$3::jsonb,$4,$5) AS result', [customer, JSON.stringify(items), JSON.stringify(shipping), payment, key]);
  return rows[0].result;
}
async function stock(id, size, value) {
  const { rows } = await db.query('SELECT set_product_stock($1,$2,$3) AS stock', [id, size, value]);
  return rows[0].stock;
}
async function state() {
  return (await db.query(`SELECT
    (SELECT count(*)::int FROM orders) AS orders,
    (SELECT count(*)::int FROM order_items) AS lines,
    (SELECT count(*)::int FROM checkout_attempts) AS attempts,
    (SELECT jsonb_agg(jsonb_build_array(id,stock) ORDER BY id) FROM products) AS products,
    (SELECT jsonb_agg(jsonb_build_array(product_id,size,stock) ORDER BY product_id,size) FROM product_size_stock) AS sizes`)).rows[0];
}

const catalogInput = (over = {}) => ({ name: 'Admin Fixture', category: 'Bags', price: 1500.25,
  stock: 4, description: 'Fictional fixture', sizes: [], image_url: '/canta-5.jpg', images: ['/canta-5.jpg'], ...over });
async function saveCatalog(id, over = {}) {
  return (await db.query('SELECT save_admin_product($1,$2::jsonb) AS product', [id, JSON.stringify(catalogInput(over))])).rows[0].product;
}

test('catalog create initializes sized inventory to zero instead of trusting overall stock', async () => {
  const product = await saveCatalog(null, { category: "Women's Dress", sizes: ['S', 'M'], stock: 900 });
  assert.equal(product.stock, 0);
  assert.deepEqual((await db.query('SELECT size, stock FROM product_size_stock WHERE product_id=$1 ORDER BY size', [product.id])).rows,
    [{ size: 'M', stock: 0 }, { size: 'S', stock: 0 }]);
  assert.equal((await saveCatalog(null)).stock, 4);
});

test('catalog size edits retain quantities, remove obsolete rows and initialize new rows atomically', async () => {
  await stock(sized, 'S', 2);
  await db.query("INSERT INTO product_size_stock(product_id,size,stock) VALUES($1,'XXL',99)", [sized]);
  const product = await saveCatalog(sized, { category: "Women's Dress", sizes: ['S', 'L'], stock: 900 });
  assert.equal(product.stock, 2);
  assert.deepEqual((await db.query('SELECT size,stock FROM product_size_stock WHERE product_id=$1 ORDER BY size', [sized])).rows,
    [{ size: 'L', stock: 0 }, { size: 'S', stock: 2 }]);
  await assert.rejects(checkout([{ id: sized, size: 'M', quantity: 1, color: 'Brown' }]), /INVALID_OPTION/);
  await assert.rejects(checkout([{ id: sized, size: 'L', quantity: 1, color: 'Brown' }]), /OUT_OF_STOCK|INSUFFICIENT_STOCK/);
});

test('failure initializing a size rolls back the product insert', async () => {
  const before = await state();
  await db.exec(`CREATE FUNCTION fixture_fail_size() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'FIXTURE_SIZE_FAILURE'; END $$;
    CREATE TRIGGER fixture_fail_size BEFORE INSERT ON product_size_stock FOR EACH ROW EXECUTE FUNCTION fixture_fail_size();`);
  try {
    await assert.rejects(saveCatalog(null, { sizes: ['M'] }), /FIXTURE_SIZE_FAILURE/); assert.deepEqual(await state(), before);
    await assert.rejects(saveCatalog(sized, { sizes: ['S','L'] }), /FIXTURE_SIZE_FAILURE/); assert.deepEqual(await state(), before);
  }
  finally { await db.exec('DROP TRIGGER fixture_fail_size ON product_size_stock; DROP FUNCTION fixture_fail_size()'); }
});

test('metadata edits cannot restore stock consumed after opening an unsized product form', async () => {
  await checkout([{ id: unsized, quantity: 1 }]);
  assert.equal((await saveCatalog(unsized, { stock: 999 })).stock, 0);
  const changed = await saveCatalog(sized, { sizes: [], stock: 999 });
  assert.equal(changed.stock, 0);
  assert.equal((await db.query('SELECT count(*)::int AS count FROM product_size_stock WHERE product_id=$1', [sized])).rows[0].count, 0);
});

test('catalog rejects invalid data and missing IDs without changing inventory', async () => {
  const before = await state();
  for (const invalid of [{ name: ' ' }, { price: -1 }, { price: null }, { price: 2.123 }, { stock: -1 }, { stock: 0.5 }, { stock: 2147483648 }, { sizes: ['M','M'] }, { sizes: ['wrong'] }, { sizes: [36] }, { category: 'wrong' }]) {
    await assert.rejects(saveCatalog(sized, invalid), /INVALID_PRODUCT/);
    assert.deepEqual(await state(), before);
  }
  await assert.rejects(saveCatalog(randomUUID()), /PRODUCT_NOT_FOUND/);
  await assert.rejects(db.query('UPDATE products SET price=-1 WHERE id=$1', [unsized]), /products_admin_price_check/);
  await assert.rejects(db.query('UPDATE products SET stock=-1 WHERE id=$1', [unsized]), /products_admin_stock_check/);
});

test('browser roles cannot save products or bypass product-image guards through legacy policies', async () => {
  const { rows: [permissions] } = await db.query(`SELECT
    has_function_privilege('anon','save_admin_product(uuid,jsonb)','EXECUTE') AS anon,
    has_function_privilege('authenticated','save_admin_product(uuid,jsonb)','EXECUTE') AS customer,
    has_function_privilege('service_role','save_admin_product(uuid,jsonb)','EXECUTE') AS service`);
  assert.deepEqual(permissions, { anon: false, customer: false, service: true });
  // Prove restrictive RLS guards still deny a historical column grant.
  await db.exec('GRANT INSERT(name,category,price) ON products TO authenticated; SET ROLE authenticated');
  try {
    await assert.rejects(db.exec("INSERT INTO products(name,category,price) VALUES('Forged','Bags',10)"), /row-level security/);
    await assert.rejects(db.exec("INSERT INTO storage.objects(bucket_id,name) VALUES('product-images','forged.jpg')"), /row-level security/);
  } finally { await db.exec('RESET ROLE; REVOKE INSERT(name,category,price) ON products FROM authenticated'); }
});

test('catalog migration can be reapplied without losing products or quantities', async () => {
  const before = await state();
  await db.exec(readFileSync(new URL('../supabase_admin_catalog_migration.sql', import.meta.url), 'utf8'));
  assert.deepEqual(await state(), before);
});

test('read-only catalog inspector recognizes current RPCs and detects permission regressions', async () => {
  const findings = await inspectAdminCatalog(db);
  assert.equal(findings.every(finding => finding.passed), true, JSON.stringify(findings.filter(finding => !finding.passed)));
  await db.exec('GRANT EXECUTE ON FUNCTION save_admin_product(uuid,jsonb) TO authenticated');
  try {
    const findings = await inspectAdminCatalog(db);
    assert.equal(findings.find(finding => finding.label.includes('save_admin_product')).passed, false);
  } finally { await db.exec('REVOKE EXECUTE ON FUNCTION save_admin_product(uuid,jsonb) FROM authenticated'); }
});

test('deleting a product preserves purchased quantity and price in historical order lines', async () => {
  const order = await checkout([{ id: unsized, quantity: 1 }]);
  await db.query('DELETE FROM products WHERE id=$1', [unsized]);
  const { rows: [line] } = await db.query('SELECT product_id,quantity,unit_price FROM order_items WHERE order_id=$1', [order.order_id]);
  assert.equal(line.product_id, null); assert.equal(line.quantity, 1); assert.equal(Number(line.unit_price), 999.5);
});

test('identical replay returns the original order even after the last unit is gone', async () => {
  const key = randomUUID();
  const items = [{ id: unsized, quantity: 1, size: null, color: null, price: 1 }];
  const first = await checkout(items, key);
  assert.equal(Number(first.total), 999.5);
  const saved = await state();
  assert.equal(first.replayed, false);
  assert.deepEqual(await checkout(items, key), { ...first, replayed: true });
  assert.deepEqual(await state(), saved);
  assert.equal(saved.orders, 1);
  assert.equal(saved.attempts, 1);
});
test('reusing a key with changed items, address or payment rejects without side effects', async () => {
  const key = randomUUID();
  const items = [{ id: sized, quantity: 1, size: 'M', color: 'Brown' }];
  await checkout(items, key);
  const saved = await state();
  await assert.rejects(checkout([{ ...items[0], quantity: 2 }], key), /IDEMPOTENCY_CONFLICT/);
  await assert.rejects(checkout(items, key, user, { ...address, city: 'Changed' }), /IDEMPOTENCY_CONFLICT/);
  await assert.rejects(checkout(items, key, user, address, 'cash_on_delivery'), /IDEMPOTENCY_CONFLICT/);
  assert.deepEqual(await state(), saved);
});
test('attempt keys are scoped to the authenticated customer', async () => {
  const key = randomUUID();
  const items = [{ id: sized, quantity: 1, size: 'M', color: 'Brown' }];
  const first = await checkout(items, key);
  const second = await checkout(items, key, otherUser);
  assert.notEqual(first.order_id, second.order_id);
  assert.equal((await state()).orders, 2);
});
test('missing and invented size/color choices fail and roll back the full transaction', async () => {
  const saved = await state();
  for (const item of [
    { id: sized, quantity: 1 }, { id: sized, quantity: 1, size: 'XXL', color: 'Brown' },
    { id: sized, quantity: 1, size: 'M', color: 'Purple' }, { id: sized, quantity: 1, size: 'M' },
    { id: unsized, quantity: 1, size: 'M' }, { id: unsized, quantity: 1, color: 'Black' },
    { id: demo, quantity: 1, size: 'M', color: 'Invented' },
  ]) {
    await assert.rejects(checkout([item]), /INVALID_OPTION/);
    assert.deepEqual(await state(), saved);
  }
});
test('sized orders snapshot options and share stock across colors, preserving aggregate', async () => {
  const order = await checkout([{ id: sized, quantity: 1, size: 'M', color: 'Brown' }, { id: sized, quantity: 2, size: 'M', color: 'Black' }]);
  assert.equal(Number(order.total), 7500);
  assert.equal(Number((await db.query('SELECT stock FROM products WHERE id=$1', [sized])).rows[0].stock), 0);
  assert.deepEqual((await db.query('SELECT size,color,quantity FROM order_items ORDER BY quantity')).rows,
    [{ size: 'M', color: 'Brown', quantity: 1 }, { size: 'M', color: 'Black', quantity: 2 }]);
  await assert.rejects(checkout([{ id: sized, quantity: 1, size: 'M', color: 'Brown' }]), /OUT_OF_STOCK/);
});
test('a later-line failure leaves no order, attempt, or earlier stock decrement', async () => {
  const saved = await state();
  await assert.rejects(checkout([{ id: unsized, quantity: 1 }, { id: sized, quantity: 1, size: 'S', color: 'Brown' }]), /OUT_OF_STOCK/);
  assert.deepEqual(await state(), saved);
});
test('missing stock rows fail closed and size edits atomically recalculate configured stock', async () => {
  await db.query('DELETE FROM product_size_stock WHERE product_id=$1 AND size=$2', [sized, 'M']);
  await assert.rejects(checkout([{ id: sized, quantity: 1, size: 'M', color: 'Brown' }]), /OUT_OF_STOCK/);
  assert.equal(await stock(sized, 'M', 4), 4);
  assert.equal(await stock(sized, 'S', 2), 6);
  const saved = await state();
  await assert.rejects(stock(sized, 'XXL', 9), /INVALID_OPTION/);
  await assert.rejects(stock(sized, null, 9), /INVALID_OPTION/);
  await assert.rejects(stock(unsized, 'M', 9), /INVALID_OPTION/);
  await assert.rejects(stock(unsized, null, -1), /INVALID_STOCK/);
  await assert.rejects(stock(randomUUID(), null, 2), /PRODUCT_NOT_FOUND/);
  assert.deepEqual(await state(), saved);
  assert.equal(await stock(unsized, null, 2), 2);
});
test('obsolete size rows cannot inflate aggregate stock', async () => {
  await db.query('INSERT INTO product_size_stock(product_id,size,stock) VALUES($1,$2,100)', [sized, 'Removed']);
  assert.equal(await stock(sized, 'M', 4), 4);
  await checkout([{ id: sized, quantity: 1, size: 'M', color: 'Black' }]);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [sized])).rows[0].stock, 3);
});
test('customer roles cannot invoke purchase/stock RPCs or read private attempts; old RPC is removed', async () => {
  assert.equal((await db.query("SELECT to_regprocedure('public.create_checkout_order(uuid,jsonb,jsonb,text)') AS old")).rows[0].old, null);
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`SET ROLE ${role}`);
    try {
      await assert.rejects(checkout([{ id: unsized, quantity: 1 }]), /permission denied/);
      await assert.rejects(stock(unsized, null, 2), /permission denied/);
      await assert.rejects(db.query('SELECT * FROM checkout_attempts'), /permission denied/);
    } finally { await db.exec('RESET ROLE'); }
  }
});
test('staging product-option setup preserves IDs and provides mixed and zero-stock fixtures', async () => {
  const fixtures = ['44444444-4444-4444-8444-444444444444', '55555555-5555-4555-8555-555555555555', '66666666-6666-4666-8666-666666666666'];
  for (const [index, image] of ['/kadin-bluz-1.jpg', '/demo-products/womens-dress/01.jpg', '/demo-products/womens-dress/05.jpg'].entries()) {
    await db.query('INSERT INTO products(id,name,price,image_url) VALUES($1,$2,1000,$3)', [fixtures[index], `Fixture ${index}`, image]);
  }
  await db.exec(readFileSync(new URL('./staging_product_options.sql', import.meta.url), 'utf8'));
  const rows = (await db.query('SELECT id,sizes,stock FROM products WHERE id=ANY($1::uuid[]) ORDER BY id', [fixtures])).rows;
  assert.deepEqual(rows.map((row) => row.id), fixtures);
  assert.deepEqual(rows.map((row) => row.stock), [9, 6, 0]);
  assert.ok(rows.every((row) => row.sizes.join(',') === 'S,M,L'));
});

async function orderStatus(id, status) {
  return (await db.query('SELECT set_admin_order_status($1,$2) AS result', [id, status])).rows[0].result;
}

test('cancellation restores unsized stock once and repeated cancellation does not add stock', async () => {
  const order = await checkout([{ id: unsized, quantity: 1 }]);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [unsized])).rows[0].stock, 0);
  const cancelled = await orderStatus(order.order_id, 'cancelled');
  assert.equal(cancelled.status, 'cancelled');
  assert.ok(cancelled.stock_restored_at);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [unsized])).rows[0].stock, 1);
  assert.deepEqual(await orderStatus(order.order_id, 'cancelled'), cancelled);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [unsized])).rows[0].stock, 1);
});

test('cancellation queues a waiting restock alert once when it restores the last unit', async () => {
  const order = await checkout([{ id: unsized, quantity: 1 }]);
  await db.query("SELECT subscribe_restock($1,'fixture@example.invalid',null,null,$2)", [unsized,'a'.repeat(64)]);
  assert.equal((await db.query('SELECT claim_restock_notifications(null,10)')).rows.length,0);
  await orderStatus(order.order_id,'cancelled');
  const queued = (await db.query('SELECT claim_restock_notifications(null,10) AS alert')).rows;
  assert.equal(queued.length,1);
  await orderStatus(order.order_id,'cancelled');
  assert.equal((await db.query('SELECT claim_restock_notifications(null,10)')).rows.length,0);
});

test('sized cancellation restores shared-color quantities and configured aggregate', async () => {
  const order = await checkout([{ id: sized, size: 'M', color: 'Brown', quantity: 1 }, { id: sized, size: 'M', color: 'Black', quantity: 1 }]);
  await orderStatus(order.order_id, 'processing');
  await orderStatus(order.order_id, 'cancelled');
  assert.equal((await db.query("SELECT stock FROM product_size_stock WHERE product_id=$1 AND size='M'", [sized])).rows[0].stock, 3);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [sized])).rows[0].stock, 3);
});

test('orders follow forward transitions and shipped orders cannot cancel or restore stock', async () => {
  const order = await checkout([{ id: unsized, quantity: 1 }]);
  await assert.rejects(orderStatus(order.order_id, 'shipped'), /INVALID_TRANSITION/);
  await orderStatus(order.order_id, 'processing');
  await orderStatus(order.order_id, 'shipped');
  await assert.rejects(orderStatus(order.order_id, 'cancelled'), /INVALID_TRANSITION/);
  await orderStatus(order.order_id, 'delivered');
  await assert.rejects(orderStatus(order.order_id, 'processing'), /INVALID_TRANSITION/);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [unsized])).rows[0].stock, 0);
});

test('changed inventory configuration rolls back earlier restoration and cancellation together', async () => {
  const order = await checkout([{ id: sized, size: 'M', color: 'Brown', quantity: 1 }, { id: unsized, quantity: 1 }]);
  await db.query("UPDATE products SET sizes=ARRAY['M'] WHERE id=$1", [unsized]);
  await assert.rejects(orderStatus(order.order_id, 'cancelled'), /INVENTORY_CONFIGURATION_CHANGED/);
  assert.equal((await db.query('SELECT status FROM orders WHERE id=$1', [order.order_id])).rows[0].status, 'pending');
  assert.equal((await db.query("SELECT stock FROM product_size_stock WHERE product_id=$1 AND size='M'", [sized])).rows[0].stock, 2);
});

test('deleted product lines do not recreate inventory during cancellation', async () => {
  const order = await checkout([{ id: unsized, quantity: 1 }]);
  await db.query('DELETE FROM products WHERE id=$1', [unsized]);
  assert.equal((await orderStatus(order.order_id, 'cancelled')).status, 'cancelled');
  assert.equal((await db.query('SELECT count(*)::int AS count FROM products WHERE id=$1', [unsized])).rows[0].count, 0);
});

test('historically cancelled orders are not retroactively restocked', async () => {
  const order = await checkout([{ id: unsized, quantity: 1 }]);
  await db.query("UPDATE orders SET status='cancelled' WHERE id=$1", [order.order_id]);
  assert.equal((await orderStatus(order.order_id, 'cancelled')).stock_restored_at, null);
  assert.equal((await db.query('SELECT stock FROM products WHERE id=$1', [unsized])).rows[0].stock, 0);
});

test('order lifecycle is service-only and review reply writes stay denied to browser roles', async () => {
  for (const role of ['anon', 'authenticated']) {
    const result = (await db.query("SELECT has_function_privilege($1,'public.set_admin_order_status(uuid,text)','EXECUTE') AS execute, has_table_privilege($1,'public.reviews','UPDATE') AS update", [role])).rows[0];
    assert.equal(result.execute, false); assert.equal(result.update, false);
  }
  assert.equal((await db.query("SELECT has_function_privilege('service_role','public.set_admin_order_status(uuid,text)','EXECUTE') AS allowed")).rows[0].allowed, true);
  await db.exec(readFileSync(new URL('../supabase_order_lifecycle_migration.sql', import.meta.url), 'utf8'));
  await db.exec(readFileSync(new URL('../supabase_review_workflow_migration.sql', import.meta.url), 'utf8'));
});
