import { randomUUID } from 'node:crypto';
import { Blocked, check } from './scope.mjs';

const address = context => ({ fullName: 'Fictional staging shopper', phone: '0000000000', address: context.manifest.runId, city: 'Fixture', postalCode: '000000' });
async function product(context, key, stock = 3, sizes = []) {
  const id = context.manifest.products[key];
  check(!context.fixtureIds.has(id), 'Fixture reused across scenarios');
  await context.db.query('INSERT INTO products(id,name,category,price,stock,image_url,sizes) VALUES($1,$2,$3,1000,$4,$5,$6)', [id, `${context.manifest.runId}-${key}-tote`, 'Bags', stock, '/canta-5.jpg', sizes]);
  context.fixtureIds.add(id);
  for (const size of sizes) await context.db.query('INSERT INTO product_size_stock(product_id,size,stock) VALUES($1,$2,$3)', [id, size, size === 'M' ? stock : 0]);
  return id;
}
const body = (context, id, extra = {}) => ({ items: [{ id, quantity: 1 }], shippingAddress: address(context), paymentMethod: 'card_demo', ...extra });
const auth = (context, user = 'a') => ({ Authorization: `Bearer ${context.users[user].token}` });
async function checkout(context, data, key = randomUUID(), user = 'a') {
  context.attempts.add(key);
  return context.api.post('/api/checkout', { headers: { ...auth(context, user), 'Idempotency-Key': key }, data });
}
export async function sqlCheckout(context, client, id, user = 'a', key = randomUUID()) {
  context.attempts.add(key);
  const result = await client.query('SELECT create_checkout_order($1::uuid,$2::jsonb,$3::jsonb,$4::text,$5::uuid) AS result', [context.manifest.users[user], JSON.stringify([{ id, quantity: 1 }]), JSON.stringify(address(context)), 'cash_on_delivery', key]);
  return result.rows[0].result;
}
async function stock(context, id) { return Number((await context.db.query('SELECT stock FROM products WHERE id=$1', [id])).rows[0].stock); }
async function independent(context) {
  const client = new context.Client({ connectionString: context.env.INTEGRATION_DATABASE_URL, connectionTimeoutMillis: 10000, statement_timeout: 15000 });
  await client.connect(); return client;
}
const scenario = (id, requirements, run) => ({ id, requirements, run });

export const scenarios = [
  scenario('AUTH-SESSION', ['AUTH-03', 'AUTH-06', 'NFR-01'], async context => {
    for (const user of ['a', 'b']) {
      const result = await context.users[user].client.auth.getUser();
      check(!result.error && result.data.user.id === context.manifest.users[user], 'Verified session identity');
    }
    const response = await context.api.post('/api/assistant/confirm', { headers: { Authorization: 'Bearer invalid-fixture-session' }, data: {} });
    check(response.status() === 401, 'Expired/forged customer token denied');
  }),
  scenario('AUTH-RECOVERY', ['AUTH-05'], async context => {
    if (!context.mail || !context.env.INTEGRATION_INBOX_ADAPTER) throw new Blocked('Enable scoped mail and provide controlled recovery inbox adapter');
    const { pathToFileURL } = await import('node:url');
    const { recoverAccount } = await import(pathToFileURL(context.env.INTEGRATION_INBOX_ADAPTER).href);
    if (typeof recoverAccount !== 'function') throw new Blocked('Inbox adapter must implement recoverAccount with valid/expired link and password restoration assertions');
    const result = await recoverAccount({ origin: context.origin, runId: context.manifest.runId, account: context.users.a, password: context.env.INTEGRATION_USER_A_PASSWORD });
    check(result?.completed === true && result?.expiredLinkDenied === true && result?.originalPasswordRestored === true, 'Recovery adapter assertions');
  }),
  scenario('ACCOUNT-OWNERSHIP', ['FAV-01', 'ORD-01', 'NFR-01'], async context => {
    const id = await product(context, 'ownership', 5);
    for (const owner of ['a', 'b']) {
      const saved = await context.users[owner].client.from('favorites').insert({ user_id: context.manifest.users[owner], product_id: id });
      check(!saved.error, 'Own favorite persists');
      await sqlCheckout(context, context.db, id, owner);
    }
    for (const [owner, other] of [['a', 'b'], ['b', 'a']]) {
      for (const table of ['orders', 'favorites']) {
        const own = await context.users[owner].client.from(table).select('*').eq('user_id', context.manifest.users[owner]);
        check(!own.error && own.data.length > 0, 'Own records visible before isolation assertion');
        const result = await context.users[owner].client.from(table).select('*').eq('user_id', context.manifest.users[other]);
        check(!result.error && result.data.length === 0, 'Cross-account records hidden');
      }
      await context.users[owner].client.from('favorites').delete().eq('user_id', context.manifest.users[other]).eq('product_id', id);
    }
    check((await context.db.query('SELECT id FROM favorites WHERE product_id=$1', [id])).rowCount === 2, 'Cross-account favorite deletes have no effect');
  }),
  scenario('ACCOUNT-BROWSER-CART', ['CART-01', 'CART-04', 'AUTH-06'], async context => {
    context.browser ??= await context.chromium.launch();
    const browserContext = await context.browser.newContext();
    try {
      const page = await browserContext.newPage();
      await page.goto(context.origin);
      const key = `sb-${context.manifest.databaseProject}-auth-token`;
      async function select(user) {
        const session = (await context.users[user].client.auth.getSession()).data.session;
        await page.evaluate(({ key, session }) => { localStorage.setItem(key, JSON.stringify(session)); }, { key, session });
        await page.reload();
        context.users[user].token = session.access_token;
        await page.getByRole('button', { name: 'My Cart', exact: true }).first().waitFor({ state: 'visible' });
      }
      const keys = Object.values(context.manifest.users).map(id => 'els-cart:' + encodeURIComponent(id));
      const lines = ['a', 'b'].map((user, i) => [{ id: Object.values(context.manifest.products)[i], name: context.manifest.runId + '-bag-' + user, category: 'Bags', price: 1000, quantity: i + 1, image_url: '/canta-5.jpg', size: null, color: null }]);
      await page.evaluate(({ keys, lines }) => keys.forEach((key, i) => localStorage.setItem(key, JSON.stringify(lines[i]))), { keys, lines });
      async function assertBag(user) {
        await page.getByRole('button', { name: 'My Cart', exact: true }).first().click();
        const bag = page.getByRole('dialog', { name: 'Shopping bag', exact: true });
        await bag.getByText(context.manifest.runId + '-bag-' + user, { exact: true }).waitFor();
        check(await bag.getByText(context.manifest.runId + '-bag-' + (user === 'a' ? 'b' : 'a'), { exact: true }).count() === 0, 'Other account bag line hidden');
        await bag.getByRole('button', { name: 'Close', exact: true }).click();
      }
      await select('a'); await assertBag('a'); await page.reload(); await assertBag('a');
      await page.getByRole('button', { name: 'Account', exact: true }).first().click();
      await page.getByRole('button', { name: 'Sign out', exact: true }).click();
      await page.getByRole('button', { name: 'My Cart', exact: true }).first().click();
      await page.getByText('Your cart is empty', { exact: false }).waitFor();
      await page.getByRole('dialog', { name: 'Shopping bag', exact: true }).getByRole('button', { name: 'Close', exact: true }).click();
      await select('b'); await assertBag('b'); await select('a'); await assertBag('a');
    } finally { await browserContext.close(); }
  }),
  scenario('ADMIN-AND-DIRECT-WRITE-DENIAL', ['ADM-02', 'PRD-03', 'NFR-01'], async context => {
    for (const path of ['/api/admin/products', '/api/admin/orders', '/api/admin/users']) {
      check((await context.api.get(path)).status() === 401, 'Anonymous private API denial');
      check((await context.api.get(path, { headers: auth(context) })).status() === 401, 'Customer private API denial');
      check((await context.api.get(path, { headers: { Cookie: 'admin_token=forged' } })).status() === 401, 'Forged admin denial');
    }
    const id = context.manifest.products.price;
    for (const client of [context.createClient(context.env.INTEGRATION_SUPABASE_URL, context.env.INTEGRATION_ANON_KEY), context.users.a.client]) {
      const attempted = await client.from('products').insert({ id, name: `${context.manifest.runId}-denied`, category: 'Bags', price: 1, stock: 0, image_url: '/canta-5.jpg', sizes: [] });
      if (!attempted.error) context.fixtureIds.add(id);
      check(Boolean(attempted.error), 'Direct catalog insert denied');
    }
    check((await context.db.query('SELECT id FROM products WHERE id=$1', [id])).rowCount === 0, 'Denied writes absent from database');
  }),
  scenario('CHECKOUT-PRICE-OPTIONS', ['CHK-03', 'CHK-05', 'CHK-07', 'CHK-09'], async context => {
    const id = await product(context, 'price', 3, ['M']);
    const invalid = await checkout(context, body(context, id));
    check(invalid.status() === 400 && await stock(context, id) === 3, 'Missing size rejects without stock change');
    const response = await checkout(context, body(context, id, { items: [{ id, quantity: 1, size: 'M', price: 1 }] }));
    check(response.ok(), 'Sized checkout succeeds');
    const result = await response.json();
    check(Number(result.total) === 1000, 'Server price overrides forged price');
    const persisted = await context.db.query('SELECT o.total,o.shipping_address,o.payment_method,oi.unit_price,oi.size FROM orders o JOIN order_items oi ON oi.order_id=o.id WHERE o.id=$1', [result.orderId]);
    check(persisted.rowCount === 1 && Number(persisted.rows[0].unit_price) === 1000 && persisted.rows[0].size === 'M' && persisted.rows[0].shipping_address.address === context.manifest.runId && persisted.rows[0].payment_method === 'card_demo' && await stock(context, id) === 2, 'Saved order snapshots and exact stock');
  }),
  scenario('CHECKOUT-REPLAY-LOST-RESPONSE', ['CHK-08', 'CHK-09', 'CHK-10'], async context => {
    const id = await product(context, 'replay', 1), key = randomUUID(), data = body(context, id);
    const original = await checkout(context, data, key);
    check(original.ok(), 'Initial checkout commit');
    // Intentionally discard the first body; independent DB evidence supplies the saved ID.
    const saved = await context.db.query('SELECT order_id FROM checkout_attempts WHERE user_id=$1 AND attempt_key=$2', [context.manifest.users.a, key]);
    check(saved.rowCount === 1, 'Attempt committed before response-loss simulation');
    const response = await checkout(context, data, key), replay = await response.json();
    check(response.ok() && replay.orderId === saved.rows[0].order_id && response.headers()['x-checkout-replayed'] === 'true', 'Replay returns original order');
    check(await stock(context, id) === 0, 'Replay does not decrement again');
    check((await checkout(context, { ...data, paymentMethod: 'cash_on_delivery' }, key)).status() === 409, 'Changed replay conflicts');
    check((await context.db.query('SELECT id FROM order_items WHERE product_id=$1', [id])).rowCount === 1, 'No extra order line');
  }),
  scenario('INDEPENDENT-LAST-UNIT', ['CHK-07', 'CHK-09', 'STK-04'], async context => {
    const id = await product(context, 'race', 1), first = await independent(context), second = await independent(context);
    try {
      const outcomes = await Promise.allSettled([sqlCheckout(context, first, id, 'a'), sqlCheckout(context, second, id, 'b')]);
      check(outcomes.filter(result => result.status === 'fulfilled').length === 1, 'Exactly one independently connected transaction wins');
      check(outcomes.some(result => result.status === 'rejected' && result.reason.message.includes('OUT_OF_STOCK')), 'Losing transaction reports stock conflict');
      check(await stock(context, id) === 0 && (await context.db.query('SELECT id FROM order_items WHERE product_id=$1', [id])).rowCount === 1, 'No negative stock or partial order lines');
    } finally { await Promise.all([first.end(), second.end()]); }
  }),
  scenario('CANCELLATION-ONE-TIME-RACE', ['AOR-04', 'STK-04'], async context => {
    const id = await product(context, 'cancel', 1), order = await sqlCheckout(context, context.db, id), first = await independent(context), second = await independent(context);
    try {
      const outcomes = await Promise.allSettled([first.query('SELECT set_admin_order_status($1,$2)', [order.order_id, 'cancelled']), second.query('SELECT set_admin_order_status($1,$2)', [order.order_id, 'cancelled'])]);
      check(outcomes.some(result => result.status === 'fulfilled') && await stock(context, id) === 1, 'Cancellation race restores once');
      check((await context.db.query('SELECT status FROM orders WHERE id=$1', [order.order_id])).rows[0].status === 'cancelled', 'Cancelled persisted');
    } finally { await Promise.all([first.end(), second.end()]); }
  }),
  scenario('CATALOG-CHECKOUT-RACE', ['PRD-05', 'STK-04', 'CHK-07'], async context => {
    const id = await product(context, 'edit', 2), client = await independent(context);
    try {
      const mutation = context.admin.patch(`/api/admin/products/${id}`, { headers: { Origin: context.origin }, data: { name: `${context.manifest.runId}-edit-tote`, category: 'Bags', price: 1000, stock: 99, sizes: [], description: '', image_url: '/canta-5.jpg', images: ['/canta-5.jpg'] } });
      const [saved, purchased] = await Promise.all([mutation, sqlCheckout(context, client, id)]);
      check(saved.ok() && purchased.order_id && await stock(context, id) === 1, 'Metadata save cannot overwrite depleted stock');
    } finally { await client.end(); }
  }),
  scenario('REVIEWS-MODERATION-PRIVACY', ['REV-01', 'REV-04', 'REV-05', 'REV-07'], async context => {
    const id = await product(context, 'review');
    const created = await context.api.post('/api/reviews', { headers: auth(context), data: { productId: id, name: 'Fictional reviewer', rating: 4, comment: context.manifest.runId } });
    check(created.status() === 201, 'Pending review creation');
    const reviewId = (await created.json()).reviewId;
    const visible = async () => { const response = await context.api.get(`/api/reviews?productId=${id}`); check(response.ok(), 'Public review read'); return (await response.json()).reviews; };
    check((await visible()).length === 0, 'Pending review hidden from public');
    const other = await context.users.b.client.from('reviews').select('id').eq('id', reviewId);
    check(!other.error && other.data.length === 0, 'Pending review hidden from B');
    const forged = await context.users.a.client.from('reviews').update({ approved: true }).eq('id', reviewId);
    check(Boolean(forged.error) || (await context.db.query('SELECT approved FROM reviews WHERE id=$1', [reviewId])).rows[0].approved === false, 'Customer cannot self-approve');
    for (const patch of [{ approved: true, reply: 'Fixture reply' }, { reply: null }, { approved: false }]) {
      const response = await context.admin.patch(`/api/admin/reviews/${reviewId}`, { headers: { Origin: context.origin }, data: patch });
      check(response.ok(), 'Admin moderation persists');
      const rows = await visible();
      check(patch.approved === false ? rows.length === 0 : rows.length === 1 && rows[0].admin_reply === (patch.reply ?? null), 'Public moderation boundary follows persisted state');
    }
  }),
  scenario('REVIEWS-PRIVATE-IMAGES', ['REV-02', 'REV-04', 'REV-05'], async context => {
    if (!context.env.INTEGRATION_STORAGE_SERVICE_KEY) throw new Blocked('Private-image scenario requires staging storage cleanup credential');
    context.storage = context.createClient(context.env.INTEGRATION_SUPABASE_URL, context.env.INTEGRATION_STORAGE_SERVICE_KEY, { auth: { persistSession: false } });
    const id = await product(context, 'reviewMedia');
    const prefix = `reviews/${id}/${context.manifest.users.a}`;
    context.storageRoots.add(prefix);
    const upload = await context.api.post('/api/reviews/upload', { headers: auth(context), multipart: { productId: id, images: { name: 'fixture.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jJ1sAAAAASUVORK5CYII=', 'base64') } } });
    check(upload.ok(), 'Private review image upload');
    const paths = (await upload.json()).paths;
    check(paths?.length === 1 && paths[0].startsWith(`${prefix}/`), 'Owned private image path');
    const publicUrl = `${context.env.INTEGRATION_SUPABASE_URL}/storage/v1/object/public/review-images/${paths[0]}`;
    check(!(await context.api.get(publicUrl)).ok(), 'Unsigned public image access denied');
    const otherRead = await context.users.b.client.storage.from('review-images').download(paths[0]);
    check(Boolean(otherRead.error), 'Other account cannot read private attachment');
    const created = await context.api.post('/api/reviews', { headers: auth(context), data: { productId: id, name: 'Fictional media reviewer', rating: 4, comment: context.manifest.runId, images: paths } });
    check(created.status() === 201, 'Pending private-photo review created');
    const reviewId = (await created.json()).reviewId;
    const publicRead = async () => { const response = await context.api.get(`/api/reviews?productId=${id}`); check(response.ok(), 'Public review media read'); return (await response.json()).reviews; };
    check((await publicRead()).length === 0, 'Pending attachment omitted from public review API');
    check((await context.admin.patch(`/api/admin/reviews/${reviewId}`, { headers: { Origin: context.origin }, data: { approved: true } })).ok(), 'Media review approval');
    const rows = await publicRead();
    check(rows.length === 1 && rows[0].displayImages?.length === 1 && !('images' in rows[0]) && !('user_id' in rows[0]), 'Approved API exposes signed image without raw ownership/path fields');
    const signed = new URL(rows[0].displayImages[0]);
    check(signed.origin === new URL(context.env.INTEGRATION_SUPABASE_URL).origin && signed.pathname.startsWith('/storage/v1/object/sign/review-images/'), 'Signed image is on the staging project');
    check((await context.api.get(signed.href)).ok(), 'Signed private attachment readable');
    signed.searchParams.set('token', 'invalid-fixture-token');
    check(!(await context.api.get(signed.href)).ok(), 'Forged signed token denied');
  }),
  scenario('RESTOCK-ELIGIBILITY-WORKERS', ['RST-01', 'RST-02', 'RST-03', 'RST-05', 'RST-06'], async context => {
    const id = await product(context, 'restock', 0, ['S', 'M']), email = context.env.INTEGRATION_USER_A_EMAIL;
    for (const size of ['S', 'M']) {
      const response = await context.api.post('/api/restock-notifications', { data: { productId: id, email, size } });
      check(response.status() === 201, 'Unavailable exact-size subscription');
    }
    const duplicate = await context.api.post('/api/restock-notifications', { data: { productId: id, email: email.toUpperCase(), size: 'S' } });
    check(duplicate.status() === 200, 'Normalized duplicate subscription');
    await context.db.query('SELECT set_product_stock($1,$2,$3)', [id, 'M', 2]);
    const a = await independent(context), b = await independent(context);
    try {
      const claims = await Promise.all([a.query('SELECT claim_restock_notifications($1,10) AS claim', [id]), b.query('SELECT claim_restock_notifications($1,10) AS claim', [id])]);
      const claimed = claims.flatMap(result => result.rows.map(row => row.claim));
      check(claimed.length === 1 && claimed[0].size === 'M', 'Independent workers lease eligible M once');
      const row = claimed[0];
      const prepared = await context.db.query('SELECT prepare_restock_delivery($1,$2,$3::jsonb) AS payload', [row.id, row.claim_token, JSON.stringify({ fixture: context.manifest.runId })]);
      check(Boolean(prepared.rows[0].payload), 'Eligible preparation freezes payload');
      await context.db.query('SELECT finish_restock_delivery($1,$2,false,$3,true)', [row.id, row.claim_token, 'PROVIDER_UNCONFIRMED']);
      const pending = await context.db.query('SELECT * FROM restock_notifications WHERE id=$1', [row.id]);
      check(pending.rowCount === 1 && !pending.rows[0].notified_at && new Date(pending.rows[0].next_attempt_at) > new Date(), 'Unconfirmed delivery remains unsent with future retry');
      const stale = await context.db.query('SELECT finish_restock_delivery($1,$2,true,NULL,true) AS accepted', [row.id, row.claim_token]);
      check(stale.rows[0].accepted === false, 'Finished lease token cannot acknowledge later work');
      await context.db.query('UPDATE restock_notifications SET next_attempt_at=now()-interval \'1 second\' WHERE id=$1 AND product_id=$2', [row.id, id]);
      const retried = (await context.db.query('SELECT claim_restock_notifications($1,10) AS claim', [id])).rows.map(row => row.claim);
      check(retried.length === 1 && retried[0].claim_token !== row.claim_token, 'Retry acquires a new lease');
      const frozen = await context.db.query('SELECT prepare_restock_delivery($1,$2,$3::jsonb) AS payload', [row.id, retried[0].claim_token, JSON.stringify({ changed: context.manifest.runId })]);
      check(JSON.stringify(frozen.rows[0].payload) === JSON.stringify(prepared.rows[0].payload), 'Retry retains original frozen payload');
      await context.db.query('SELECT finish_restock_delivery($1,$2,false,$3,false)', [row.id, retried[0].claim_token, 'PERMANENT_FIXTURE_FAILURE']);
      check((await context.db.query('SELECT needs_review FROM restock_notifications WHERE id=$1', [row.id])).rows[0].needs_review, 'Permanent failure parks for operator review');
      const unsub = await context.db.query('SELECT id,unsubscribe_token FROM restock_notifications WHERE product_id=$1 AND size=$2', [id, 'S']);
      const link = `/api/restock-notifications/unsubscribe?token=${unsub.rows[0].unsubscribe_token}`;
      check((await context.api.get(link)).ok() && (await context.api.get(link)).ok(), 'Scoped unsubscribe is repeat-safe');
      check((await context.db.query('SELECT id FROM restock_notifications WHERE id=$1', [unsub.rows[0].id])).rowCount === 0, 'Unsubscribe removes only its fixture request');
      // No worker/mail endpoint is called; all queue work is product-scoped.
    } finally { await Promise.all([a.end(), b.end()]); }
  }),
  scenario('RESTOCK-MAIL-SCHEDULER', ['RST-04', 'RST-05', 'RST-06'], async context => {
    if (!context.mail || !context.env.INTEGRATION_INBOX_ADAPTER) throw new Blocked('Controlled inbox, isolated queue and scheduler adapter required; real mail is separately gated');
    const { pathToFileURL } = await import('node:url');
    const { verifyScheduledDelivery } = await import(pathToFileURL(context.env.INTEGRATION_INBOX_ADAPTER).href);
    if (typeof verifyScheduledDelivery !== 'function') throw new Blocked('Inbox adapter must implement scoped scheduler/provider/inbox/unsubscribe assertions');
    const result = await verifyScheduledDelivery({ origin: context.origin, runId: context.manifest.runId, productId: context.manifest.products.restock });
    check(result?.schedulerObserved && result?.providerAccepted && result?.inboxReceived && result?.unsubscribeVerified, 'Real scheduled mail evidence');
  }),
  scenario('ASSISTANT-FRESH-CONFIRMATION', ['AST-02', 'AST-05', 'AST-07'], async context => {
    const id = await product(context, 'assistant', 2);
    const data = { productId: id, quantity: 1, size: null, color: null, price: 1000, cart: [] };
    const accepted = await context.api.post('/api/assistant/confirm', { headers: auth(context), data });
    check(accepted.ok() && await stock(context, id) === 2, 'Confirmation reserves no stock');
    await context.db.query('SELECT set_product_stock($1,NULL,0)', [id]);
    check((await context.api.post('/api/assistant/confirm', { headers: auth(context), data })).status() === 409, 'Fresh confirmation rejects stale stock');
    await context.db.query('SELECT set_product_stock($1,NULL,2)', [id]);
    await context.db.query('UPDATE products SET price=1100 WHERE id=$1', [id]);
    check((await context.api.post('/api/assistant/confirm', { headers: auth(context), data })).status() === 409, 'Fresh confirmation rejects stale price');
    check((await context.api.post('/api/assistant/confirm', { data })).status() === 401, 'Account removal denies confirmation');
  }),
  scenario('ASSISTANT-REAL-PROVIDER', ['AST-03', 'AST-08', 'AST-12', 'AST-13', 'AST-14'], async context => {
    if (!context.provider) throw new Blocked('Real-provider requests require separate run-scoped enablement and configured Groq budget');
    const id = context.manifest.products.assistant;
    const response = await context.api.post('/api/assistant', { data: { messages: [{ role: 'user', content: `Find the bag named ${context.manifest.runId}-assistant-tote. What is its price?` }], display: { currency: 'INR', rate: 1 } } });
    check(response.ok(), 'Real provider response');
    const result = await response.json();
    check(result.products?.some(product => String(product.id) === id && Number(product.price) === 1100), 'Provider cards grounded in fresh fixture catalog');
  }),
];
