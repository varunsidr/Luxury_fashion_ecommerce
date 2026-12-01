import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const productKeys = ['ownership', 'price', 'replay', 'race', 'cancel', 'edit', 'review', 'reviewMedia', 'restock', 'assistant'];
export const migrations = ['supabase_purchase_safeguards_migration.sql', 'supabase_admin_catalog_migration.sql', 'supabase_order_lifecycle_migration.sql', 'supabase_review_workflow_migration.sql', 'supabase_restock_delivery_migration.sql'];
export const functions = ['create_checkout_order', 'set_product_stock', 'save_admin_product', 'set_admin_order_status', 'subscribe_restock', 'claim_restock_notifications', 'prepare_restock_delivery', 'finish_restock_delivery'];
export class Blocked extends Error {}
export class CheckFailure extends Error {}
export function check(condition, code) { if (!condition) throw new CheckFailure(code); }
export function digest(value) { return createHash('sha256').update(value).digest('hex'); }

/** Validate the full write boundary before any network operation. No production default. */
export function configuration(env, read = path => JSON.parse(readFileSync(path, 'utf8'))) {
  for (const key of ['INTEGRATION_MANIFEST', 'INTEGRATION_ORIGIN', 'INTEGRATION_REVISION', 'INTEGRATION_DATABASE_URL', 'INTEGRATION_SUPABASE_URL', 'INTEGRATION_ANON_KEY', 'INTEGRATION_USER_A_EMAIL', 'INTEGRATION_USER_A_PASSWORD', 'INTEGRATION_USER_B_EMAIL', 'INTEGRATION_USER_B_PASSWORD', 'INTEGRATION_ADMIN_USERNAME', 'INTEGRATION_ADMIN_PASSWORD']) {
    if (!env[key]?.trim()) throw new Blocked(`Missing ${key}`);
  }
  let manifest, origin, database, supabase;
  try {
    manifest = read(env.INTEGRATION_MANIFEST);
    origin = new URL(env.INTEGRATION_ORIGIN); database = new URL(env.INTEGRATION_DATABASE_URL); supabase = new URL(env.INTEGRATION_SUPABASE_URL);
  } catch { throw new Blocked('Invalid manifest or target URL'); }
  if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) throw new Blocked('Staging origin must be a clean HTTPS origin');
  if (manifest.environment !== 'staging' || manifest.origin !== origin.origin || !/^[a-z0-9][a-z0-9-]{7,39}$/.test(manifest.runId ?? '') || env.INTEGRATION_WRITE_SCOPE !== manifest.runId) throw new Blocked('Explicit matching staging fixture write scope required');
  if (!/^[0-9a-f]{40}$/.test(manifest.revision ?? '') || env.INTEGRATION_REVISION !== manifest.revision) throw new Blocked('Immutable revision required');
  if (!/^[a-z0-9-]+$/.test(manifest.databaseProject ?? '') || supabase.protocol !== 'https:' || supabase.hostname !== `${manifest.databaseProject}.supabase.co` || supabase.username || supabase.password || supabase.pathname !== '/' || supabase.search || supabase.hash) throw new Blocked('Supabase project identity mismatch');
  if (!['postgres:', 'postgresql:'].includes(database.protocol) || database.hostname !== manifest.databaseHost || decodeURIComponent(database.pathname.slice(1)) !== manifest.databaseName) throw new Blocked('Database target identity mismatch');
  const ids = [manifest.users?.a, manifest.users?.b, ...productKeys.map(key => manifest.products?.[key])];
  if (ids.some(id => typeof id !== 'string' || !uuid.test(id)) || new Set(ids).size !== ids.length) throw new Blocked('Distinct run-owned UUID fixture manifest required');
  for (const user of ['A', 'B']) if (!env[`INTEGRATION_USER_${user}_EMAIL`].startsWith(`${manifest.runId}-`)) throw new Blocked('Dedicated run-prefixed accounts required');
  for (const path of migrations) {
    if (!/^[a-f0-9]{64}$/.test(manifest.migrations?.[path] ?? '') || manifest.migrations[path] !== digest(readFileSync(new URL(`../../${path}`, import.meta.url)))) throw new Blocked('Migration file checksum missing or mismatched');
  }
  for (const name of functions) if (!/^[a-f0-9]{64}$/.test(manifest.functionHashes?.[name] ?? '')) throw new Blocked('Applied function hash manifest required');
  return { manifest, env, origin: origin.origin, mail: env.INTEGRATION_ENABLE_MAIL === manifest.runId, provider: env.INTEGRATION_ENABLE_PROVIDER === manifest.runId };
}

export async function executeCases(cases, context, save = async () => {}) {
  const results = [];
  for (const scenario of cases) {
    const started = Date.now();
    let status = 'Passed', reason = 'Assertions completed';
    try { await scenario.run(context); }
    catch (error) {
      status = error instanceof Blocked ? 'Blocked' : 'Failed';
      reason = error instanceof Blocked || error instanceof CheckFailure ? error.message : 'Unexpected service/runner failure; inspect privately';
    }
    results.push({ caseId: scenario.id, requirements: scenario.requirements, status, reason, durationMs: Date.now() - started });
    await save(results);
  }
  return results;
}
