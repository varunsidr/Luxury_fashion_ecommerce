import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { configuration, executeCases, Blocked, check, digest, functions } from './scope.mjs';
import { scenarios } from './scenarios.mjs';

const directory = `test-results/integration/${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}`;
await mkdir(directory, { recursive: true });
const report = { evidence: 'Configured real-service acceptance; no mocked responses', startedAt: new Date().toISOString(), results: [] };
const save = async results => { report.results = results; await writeFile(`${directory}/report.json`, JSON.stringify(report, null, 2) + '\n'); };
let context;
try {
  const config = configuration(process.env);
  Object.assign(report, { origin: config.origin, revision: config.manifest.revision, runId: config.manifest.runId, project: config.manifest.databaseProject });
  const { Client } = await import('pg');
  const { createClient } = await import('@supabase/supabase-js');
  const { chromium, request } = await import('@playwright/test');
  const db = new Client({ connectionString: config.env.INTEGRATION_DATABASE_URL, connectionTimeoutMillis: 10000, statement_timeout: 15000 });
  context = { ...config, db, Client, createClient, chromium, request, fixtureIds: new Set(), attempts: new Set(), storageRoots: new Set(), browser: null, admin: null };
  await db.connect();
  const api = await request.newContext({ baseURL: config.origin, timeout: 45000, ignoreHTTPSErrors: false });
  context.api = api;
  const response = await api.get('/api/health');
  const identity = await response.json();
  check(response.ok() && identity.revision === config.manifest.revision && identity.environment === 'staging' && identity.catalogProject === config.manifest.databaseProject, 'Deployment/database identity mismatch');
  const actualDb = await db.query('SELECT current_database() AS name');
  check(actualDb.rows[0].name === config.manifest.databaseName, 'Connected database identity mismatch');
  for (const name of functions) {
    const found = await db.query("SELECT pg_get_functiondef(p.oid) AS definition FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=$1", [name]);
    check(found.rows.length === 1 && digest(found.rows[0].definition) === config.manifest.functionHashes[name], 'Applied function definition mismatch');
  }
  const existing = await db.query('SELECT id FROM products WHERE id=ANY($1::uuid[])', [Object.values(config.manifest.products)]);
  check(existing.rowCount === 0, 'Fixture UUID already exists; reconcile prior run before continuing');
  const clients = {};
  for (const [letter, user] of [['A', 'a'], ['B', 'b']]) {
    const client = createClient(config.env.INTEGRATION_SUPABASE_URL, config.env.INTEGRATION_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const login = await client.auth.signInWithPassword({ email: config.env[`INTEGRATION_USER_${letter}_EMAIL`], password: config.env[`INTEGRATION_USER_${letter}_PASSWORD`] });
    check(!login.error && login.data.user?.id === config.manifest.users[user], 'Dedicated account identity mismatch');
    clients[user] = { client, token: login.data.session.access_token, user: login.data.user };
  }
  context.users = clients;
  context.admin = await request.newContext({ baseURL: config.origin, timeout: 20000 });
  const login = await context.admin.post('/api/admin/login', { data: { username: config.env.INTEGRATION_ADMIN_USERNAME, password: config.env.INTEGRATION_ADMIN_PASSWORD } });
  check(login.ok(), 'Staging admin login failed');
  const catalog = await context.admin.get('/api/admin/products');
  check(catalog.ok(), 'Protected catalog configuration unavailable');
  const appProducts = (await catalog.json()).products;
  const dbProducts = await db.query('SELECT id FROM products ORDER BY id LIMIT 20');
  check(Array.isArray(appProducts) && dbProducts.rows.every(row => appProducts.some(p => p.id === row.id)), 'App and direct database catalog mismatch');
  await save([{ caseId: 'PREFLIGHT', status: 'Passed', reason: 'Revision, project, accounts, applied function hashes and unused fixture IDs verified' }]);
  const results = await executeCases(scenarios, context, results => save([{ caseId: 'PREFLIGHT', status: 'Passed' }, ...results]));
  const finalIdentity = await (await api.get('/api/health')).json();
  const unchanged = finalIdentity.revision === config.manifest.revision && finalIdentity.catalogProject === config.manifest.databaseProject && finalIdentity.environment === 'staging';
  await save([...report.results, { caseId: 'FINAL-IDENTITY', status: unchanged ? 'Passed' : 'Failed', reason: unchanged ? 'Target identity remained unchanged' : 'Target changed during execution; revision-specific evidence invalid' }]);
  process.exitCode = !unchanged || results.some(result => result.status === 'Failed') ? 1 : results.some(result => result.status === 'Blocked') ? 2 : 0;
} catch (error) {
  const completed = new Set(report.results.map(result => result.caseId));
  if (report.results.some(result => result.caseId === 'PREFLIGHT' && result.status === 'Passed')) {
    await save([...report.results, { caseId: 'RUNNER', status: 'Failed', reason: 'Runner interrupted; inspect privately. Earlier attempts retained.' }, ...scenarios.filter(({ id }) => !completed.has(id)).map(({ id, requirements }) => ({ caseId: id, requirements, status: 'Blocked', reason: 'Runner interrupted before execution' }))]);
  } else {
    await save([{ caseId: 'PREFLIGHT', status: error instanceof Blocked ? 'Blocked' : 'Failed', reason: error instanceof Blocked ? error.message : 'Preflight failed; inspect configuration privately' }, ...scenarios.map(({ id, requirements }) => ({ caseId: id, requirements, status: 'Blocked', reason: 'Preflight did not pass' }))]);
  }
  process.exitCode = error instanceof Blocked ? 2 : 1;
} finally {
  if (context) {
    try {
      if (context.fixtureIds.size) {
        // Delete only resources linked to exact run-owned IDs; never reset accounts or a shared queue.
        const owned = await context.db.query('SELECT id FROM products WHERE id=ANY($1::uuid[]) AND name LIKE $2', [[...context.fixtureIds], `${context.manifest.runId}-%`]);
        check(owned.rowCount === context.fixtureIds.size, 'Cleanup ownership mismatch');
        for (const prefix of context.storageRoots) {
          const [, productId, userId] = prefix.split('/');
          check(context.fixtureIds.has(productId) && Object.values(context.manifest.users).includes(userId), 'Storage cleanup scope mismatch');
          const listing = await context.storage.storage.from('review-images').list(prefix, { limit: 1000 });
          check(!listing.error && listing.data.length < 1000 && listing.data.every(file => /^[0-9a-f-]{36}\.(png|jpg|webp)$/i.test(file.name)), 'Storage cleanup listing mismatch');
          if (listing.data.length) check(!(await context.storage.storage.from('review-images').remove(listing.data.map(file => `${prefix}/${file.name}`))).error, 'Run-owned image cleanup');
        }
        const orders = await context.db.query('SELECT DISTINCT oi.order_id FROM order_items oi WHERE oi.product_id=ANY($1::uuid[])', [[...context.fixtureIds]]);
        const ids = orders.rows.map(row => row.order_id);
        const safeOrders = await context.db.query("SELECT id FROM orders o WHERE id=ANY($1::uuid[]) AND user_id=ANY($2::uuid[]) AND shipping_address->>'address'=$3 AND NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id=o.id AND NOT (oi.product_id=ANY($4::uuid[])))", [ids, Object.values(context.manifest.users), context.manifest.runId, [...context.fixtureIds]]);
        check(safeOrders.rowCount === ids.length, 'Cleanup order scope mismatch');
        await context.db.query('BEGIN');
        await context.db.query('DELETE FROM checkout_attempts WHERE order_id=ANY($1::uuid[])', [ids]);
        await context.db.query('DELETE FROM order_items WHERE order_id=ANY($1::uuid[])', [ids]);
        await context.db.query('DELETE FROM orders WHERE id=ANY($1::uuid[]) AND user_id=ANY($2::uuid[])', [ids, Object.values(context.manifest.users)]);
        await context.db.query('DELETE FROM products WHERE id=ANY($1::uuid[]) AND name LIKE $2', [[...context.fixtureIds], `${context.manifest.runId}-%`]);
        await context.db.query('COMMIT');
      }
      report.cleanup = 'Completed for recorded run-owned fixtures; dedicated accounts retained';
    } catch { await context.db.query('ROLLBACK').catch(() => {}); report.cleanup = 'Failed: operator must reconcile this run manifest'; process.exitCode = 1; }
    await context.browser?.close().catch(() => {});
    await context.admin?.dispose().catch(() => {});
    await context.api?.dispose().catch(() => {});
    await context.db.end().catch(() => {});
  }
  report.finishedAt = new Date().toISOString();
  await save(report.results);
  for (const result of report.results) console.log(`${result.caseId}: ${result.status} — ${result.reason ?? ''}`);
  console.log(`Redacted report: ${directory}/report.json`);
}
