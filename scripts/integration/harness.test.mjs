import { test } from 'node:test';
import assert from 'node:assert/strict';
import { configuration, executeCases, Blocked, CheckFailure, migrations, functions, productKeys, digest } from './scope.mjs';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

function fixture() {
  const manifest = { environment: 'staging', origin: 'https://staging.example.invalid', revision: 'a'.repeat(40), runId: 'fixture-run', databaseProject: 'fixture', databaseHost: 'fixture-db.invalid', databaseName: 'postgres', users: { a: randomUUID(), b: randomUUID() }, products: Object.fromEntries(productKeys.map(key => [key, randomUUID()])), migrations: Object.fromEntries(migrations.map(path => [path, digest(readFileSync(new URL(`../../${path}`, import.meta.url)))])), functionHashes: Object.fromEntries(functions.map(name => [name, 'a'.repeat(64)])) };
  const env = { INTEGRATION_MANIFEST: 'fixture', INTEGRATION_ORIGIN: manifest.origin, INTEGRATION_REVISION: manifest.revision, INTEGRATION_DATABASE_URL: 'postgres://private:secret@fixture-db.invalid/postgres', INTEGRATION_SUPABASE_URL: 'https://fixture.supabase.co', INTEGRATION_ANON_KEY: 'fixture', INTEGRATION_WRITE_SCOPE: manifest.runId, INTEGRATION_USER_A_EMAIL: 'fixture-run-a@example.invalid', INTEGRATION_USER_A_PASSWORD: 'private', INTEGRATION_USER_B_EMAIL: 'fixture-run-b@example.invalid', INTEGRATION_USER_B_PASSWORD: 'private', INTEGRATION_ADMIN_USERNAME: 'fixture', INTEGRATION_ADMIN_PASSWORD: 'private' };
  return { manifest, env };
}

test('integration has no default target and requires exact write scope', () => {
  assert.throws(() => configuration({}), Blocked);
  const { env, manifest } = fixture();
  assert.equal(configuration(env, () => manifest).mail, false);
  for (const patch of [{ INTEGRATION_WRITE_SCOPE: 'wrong' }, { INTEGRATION_ORIGIN: 'https://production.example.invalid' }, { INTEGRATION_REVISION: 'branch-name' }, { INTEGRATION_USER_A_EMAIL: 'ordinary@example.invalid' }, { INTEGRATION_DATABASE_URL: 'postgres://secret@other.invalid/postgres' }]) assert.throws(() => configuration({ ...env, ...patch }, () => manifest), Blocked);
});
test('manifest rejects invalid/reused identities, migration changes and production', () => {
  const { env, manifest } = fixture();
  for (const patch of [{ environment: 'production' }, { users: { a: manifest.users.a, b: manifest.users.a } }, { migrations: {} }, { functionHashes: {} }, { products: { ...manifest.products, price: 'numeric-demo-id' } }]) assert.throws(() => configuration(env, () => ({ ...manifest, ...patch })), Blocked);
});
test('blocked and failed cases remain separate; raw service failures are redacted', async () => {
  const snapshots = [];
  const results = await executeCases([
    { id: 'pass', run: async () => {} },
    { id: 'blocked', run: async () => { throw new Blocked('Missing controlled inbox'); } },
    { id: 'failed', run: async () => { throw new CheckFailure('Expected stock'); } },
    { id: 'private', run: async () => { throw new Error('postgres://password@private customer@example.com'); } },
  ], {}, async value => snapshots.push([...value]));
  assert.deepEqual(results.map(row => row.status), ['Passed', 'Blocked', 'Failed', 'Failed']);
  assert.equal(snapshots.length, 4);
  assert.doesNotMatch(JSON.stringify(results), /password|customer@|postgres:\/\//);
});
