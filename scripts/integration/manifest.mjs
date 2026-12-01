// Read-only manifest preparation. No connection string or credentials enter output.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import pg from 'pg';
import { digest, functions, migrations, productKeys } from './scope.mjs';

let client;
try {
  const env = process.env;
  for (const key of ['INTEGRATION_ORIGIN', 'INTEGRATION_REVISION', 'INTEGRATION_DATABASE_URL', 'INTEGRATION_SUPABASE_URL', 'INTEGRATION_RUN_ID', 'INTEGRATION_USER_A_ID', 'INTEGRATION_USER_B_ID']) if (!env[key]) throw new Error();
  const database = new URL(env.INTEGRATION_DATABASE_URL), supabase = new URL(env.INTEGRATION_SUPABASE_URL), origin = new URL(env.INTEGRATION_ORIGIN);
  const manifest = { environment: 'staging', origin: origin.origin, revision: env.INTEGRATION_REVISION, runId: env.INTEGRATION_RUN_ID, databaseProject: supabase.hostname.split('.')[0], databaseHost: database.hostname, databaseName: decodeURIComponent(database.pathname.slice(1)), users: { a: env.INTEGRATION_USER_A_ID, b: env.INTEGRATION_USER_B_ID }, products: Object.fromEntries(productKeys.map(key => [key, randomUUID()])), migrations: {}, functionHashes: {} };
  client = new pg.Client({ connectionString: env.INTEGRATION_DATABASE_URL, connectionTimeoutMillis: 10000, statement_timeout: 10000 });
  await client.connect();
  for (const path of migrations) manifest.migrations[path] = digest(readFileSync(new URL(`../../${path}`, import.meta.url)));
  for (const name of functions) {
    const result = await client.query("SELECT pg_get_functiondef(p.oid) AS definition FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=$1", [name]);
    if (result.rowCount !== 1) throw new Error();
    manifest.functionHashes[name] = digest(result.rows[0].definition);
  }
  await mkdir('test-results/integration', { recursive: true });
  await writeFile('test-results/integration/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
  console.log('Prepared test-results/integration/manifest.json. Operator must review project, applied definitions, migration state, fixture scope and deployment before enabling writes.');
} catch {
  console.error('Manifest preparation blocked: verify explicit staging inputs, dedicated account IDs and applied function signatures privately. No writes performed.'); process.exitCode = 2;
} finally { await client?.end().catch(() => {}); }
