# Configured staging integration acceptance

This runner is separate from local fixtures and the guarded public `test:live` suite. It never defaults to a production origin and must not run until the operator authorizes the exact isolated staging scope. Local unit validation is `npm run test:integration:harness`; it connects to no services.

## Preparation

Use an isolated Supabase staging project and immutable application deployment. Apply the BRD migration order, inspect grants/storage and current function definitions, and provision dedicated confirmed A/B accounts whose emails start with the run ID followed by `-`. Their IDs must differ. Keep credentials in the runner's environment, never the manifest or artifacts. No automatic account creation or schema migration is performed.

Set the application `APP_ENVIRONMENT=staging`, exact 40-character `APP_REVISION` (or Vercel commit metadata), the intended public Supabase project, protected admin/limiter configuration, and `SITE_INDEXING=disabled`. Health supplies nonsecret revision/environment/project identity but remains a liveness response, not readiness proof. An immutable staging origin is mandatory; an operator must ensure it cannot alias an ordinary production environment.

Runner inputs:

| Setting | Purpose |
|---|---|
| INTEGRATION_ORIGIN | Exact HTTPS staging origin, no credentials/path/query |
| INTEGRATION_REVISION | Exact 40-character candidate commit |
| INTEGRATION_DATABASE_URL | Private direct/pooler Postgres connection to staging; independent concurrent sessions required |
| INTEGRATION_SUPABASE_URL / INTEGRATION_ANON_KEY | Matching public project/client configuration |
| INTEGRATION_RUN_ID | Unique lowercase alphanumeric/hyphen run prefix, 8–40 characters |
| INTEGRATION_USER_A_ID / INTEGRATION_USER_B_ID | Dedicated verified Auth UUIDs for manifest preparation |
| INTEGRATION_USER_A_EMAIL / INTEGRATION_USER_A_PASSWORD | Dedicated A login; email starts with run prefix + hyphen |
| INTEGRATION_USER_B_EMAIL / INTEGRATION_USER_B_PASSWORD | Dedicated B login with the same prefix rule |
| INTEGRATION_ADMIN_USERNAME / INTEGRATION_ADMIN_PASSWORD | Named staging admin login |
| INTEGRATION_MANIFEST | Path to reviewed manifest |
| INTEGRATION_WRITE_SCOPE | Exact reviewed run ID; explicit authorization gate |
| INTEGRATION_ENABLE_MAIL / INTEGRATION_ENABLE_PROVIDER | Separately set to the run ID only when those external calls are authorized |
| INTEGRATION_STORAGE_SERVICE_KEY | Optional staging server-role credential for private-image cleanup; absent input blocks only that scenario |
| INTEGRATION_INBOX_ADAPTER | Optional absolute local JS module for controlled inbox/scheduler acceptance |

With read-only staging inspection authorized, `npm run integration:manifest` writes `test-results/integration/manifest.json`: origin/revision/project/database identity, dedicated user IDs, fresh product UUIDs, local migration file checksums and hashes of installed function definitions. This does **not** prove installed definitions match current migration semantics: inspect them and migration application records before approving the manifest. The runner rejects function drift, changed local migration files and existing product fixture IDs. Never edit the manifest to bypass an unexplained mismatch. Point INTEGRATION_MANIFEST at the reviewed file, then set INTEGRATION_WRITE_SCOPE and run `npm run test:integration` only under the approved scope.

## Staging setup checklist

As of 1 December 2026, no staging environment has been supplied. Every hosted step below is pending; local test success does not complete it. Use this list after the local release-preparation commit is created.

- [ ] Record the candidate's full `git rev-parse HEAD` and confirm `git status --short` is empty. Use that exact revision for the deployment and runner; do not substitute a branch name.
- [ ] Create an isolated Supabase project and a separate immutable HTTPS staging deployment. Record their nonsecret project reference and origin. Keep ordinary customer data and production credentials out of this environment.
- [ ] Apply the [README migration sequence](../README.md), including the final restock delivery migration. Apply the checkout profile fix where required. Inspect migration records, grants, private `review-images` storage, public `product-images` upload restrictions and installed function semantics. Never apply an older checkout definition after purchase safeguards. No migration is run by manifest generation or the acceptance runner.
- [ ] Configure the staging application for Node 24 with its public Supabase URL/anon key, server service-role key, named admin credential hashes, separate admin signing and rate-limit secrets, verified proxy handling and recovery redirect allowlist. Set `APP_ENVIRONMENT=staging`, `APP_REVISION` to the candidate SHA, `NEXT_PUBLIC_SITE_URL` to the staging origin and `SITE_INDEXING=disabled`. Leave optional mail/provider calls disabled until their scoped checks are ready.
- [ ] Deploy the candidate and check `/api/health` reports the exact revision, `staging` and intended project. Check robots/noindex behavior. Health is not dependency readiness. Inspect the hosted database read-only with `npm run security:check-db` using an explicitly configured staging `DATABASE_URL`; retain its findings and remaining inspector limits.
- [ ] Choose a fresh run ID (8–40 lowercase alphanumeric/hyphen characters). Provision two distinct confirmed Auth users with emails beginning with that run ID plus `-`, and a named staging admin. Record IDs and controlled recipient aliases privately. Broad catalog/admin seeding and the retired reset endpoint are unnecessary for the run-owned product fixtures.
- [ ] Configure the runner inputs in the table above in its local process environment. Keep passwords, connection strings and keys outside Git/chat/reports. Do not substitute the existing `.env.local` application's credentials; the runner does not automatically load that file. `INTEGRATION_WRITE_SCOPE`, mail and provider enablement remain unset during preparation.
- [ ] Generate `test-results/integration/manifest.json` with `npm run integration:manifest` after read-only staging inspection is authorized. Review the exact deployment, project/database, account UUIDs, unused fixture UUIDs, migration checksums and installed-function hashes. A generated hash proves identity, not correct migration semantics. Resolve mismatches before proceeding.
- [ ] Review the concrete manifest's write/cleanup scope. Then set `INTEGRATION_MANIFEST` and `INTEGRATION_WRITE_SCOPE` to its path and exact run ID under the authorized staging scope. Run `npm run test:integration`; retain the unique report directory, independent-session results, failures, blocks and cleanup outcome. Missing mail/provider prerequisites remain Blocked.
- [ ] For mail/recovery, configure an allowlisted controlled inbox, verified sender and scheduler plus the documented inbox adapter, and separately enable mail for the run ID. For model checks, configure the staging provider and approved budget, and separately enable provider calls. Reruns retain earlier reports and use fresh run-owned fixture scope. Provider acceptance and inbox receipt remain distinct evidence.
- [ ] Complete the remaining runbook boundaries listed below, remote CI, guarded public smoke and manual device/accessibility/performance checks. Review exclusions and sign off against the same application/database/configuration baseline before a production release decision.

`test:integration:harness` checks runner guards before staging exists. `test:purchase` also exercises the actual staging SQL checkout helper against isolated applied migrations, checking the current argument order, saved address/payment/price, stock decrement and same-key replay across distinct accounts. This is single-connection local evidence, not hosted concurrency. Do not manufacture a live manifest from placeholders or label pending hosted steps Passed. The release-preparation handoff under ignored `test-results` records the exact local candidate SHA after commit; this checklist remains the tracked setup reference.

## Scenarios and boundaries

Independently reported cases cover verified/forged sessions, cross-account reads, browser account bags, admin/direct-write denials, trusted price/options and persisted snapshots, lost-response replay/conflict, independent last-unit checkout, one-time cancellation races, catalog/checkout interaction, pending/public moderation, private image upload/public denial/signed access/forged-token denial with scoped object cleanup, product-scoped restock workers/retry/permanent parking/frozen payload/stale-token denial and repeated unsubscribe, fresh assistant confirmation and optionally real model cards. The browser bag test preloads untrusted account-scoped lines while using real sessions; it does not establish UI add-to-bag, late-checkout-response isolation or cross-device persistence. Lost response is simulated by discarding a committed API response; it does not prove network-outage handling in the checkout UI.

Concurrency uses separate `pg.Client` sessions, never one PGlite connection. SQL-level races exercise applied database functions; the catalog race also uses the real admin route. No broad reset, unscoped worker, hosted seed or production load injection is used. Product fixtures are created only at manifest UUIDs with run-prefixed names. Cleanup checks exact product identity, order ownership, run address marker and absence of unrelated product lines before deleting run-owned attempts/lines/orders/products. Dedicated accounts remain. Cleanup failure is a failed run requiring operator reconciliation; no generic reset fallback exists.

Mail scenarios require an operator-supplied controlled-inbox adapter. `recoverAccount({origin,runId,account,password})` must request/follow actual recovery, reject expired links, prove changed-password login and restore the original password; return `{completed,expiredLinkDenied,originalPasswordRestored}`. `verifyScheduledDelivery({origin,runId,productId})` must independently observe a real external scheduler invocation, provider acceptance, controlled inbox message/links and token unsubscribe; return `{schedulerObserved,providerAccepted,inboxReceived,unsubscribeVerified}`. Keep recipient allowlists, test budgets and redacted supporting evidence in the operator's evidence store. Never return secrets or raw messages. Missing adapter/mail enablement is Blocked, never a successful skip. Provider requests are separately gated and use fictional catalog prompts only.

The runner is a foundation for the runbook, not an implementation of every boundary in its 17 scenario families. Signup/confirmation policy, private review-image expiry, stock-save/cancellation-versus-checkout races, restock age/expired-lease/backlog scenarios, model relevance/compound intent suites, held-response account switches, shared limiter across instances, proxy spoofing and real device/manual accessibility still require separate cases/evidence before their full requirements can pass. Existing local tests retain their scope.

## Evidence

The runner saves each attempted case immediately to `test-results/integration/<timestamp-unique-id>/report.json` with revision, origin, run ID, project, time, case/requirement IDs and Passed/Failed/Blocked. It does not retry or erase failed attempts. Reports omit credentials, tokens, email, provider text and raw errors. Exit 1 means failure or cleanup failure; exit 2 means blocked prerequisites; exit 0 requires every included case to pass. Each execution writes a unique timestamp/UUID directory, preserving previous failed and blocked attempts. A passing case never passes an entire requirement automatically. See LIVE_ACCEPTANCE.md for additional required evidence.
