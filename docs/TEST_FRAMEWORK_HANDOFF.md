# Test framework handoff

Reviewed 4 December 2026 (Asia/Calcutta). Start here before generating or running deployment tests. This file contains nonsecret target information; credentials belong in the runner's private configuration.

## Fetch and choose the environment

Fetch application branch `release/v1-candidate-2026-12-01` from `varunsidr/Luxury_fashion_ecommerce`. This pushed handoff includes [checksum-bound nonsecret evidence](testing/evidence/2026-12-03/manifest.json), [framework inputs](testing/framework-inputs.json) and the [readiness example](testing/staging-preview.example.json), so another checkout does not require the ignored local ZIP or private test-results directory. Keep application source, framework source and deployment revisions separate.

The verified target below is already hosted: Vercel Preview plus the isolated Supabase project. It needs no localhost app server. After framework hosting-access integration and baseline review, its guarded public command is `npm run test:ecommerce:read-only -- --retries=0 --workers=1` with `ECOMMERCE_BASE_URL` set to the exact recorded Preview origin. Credentials are private runner inputs; a Git push does not transfer them or start the framework automatically.

For a disposable local environment, the existing framework command is `npm run test:ecommerce:integration -- <clean-pinned-application-checkout> <new-evidence-directory>`. It starts its own Docker/Supabase services and local app, requires Docker/Node 24 and the framework's reviewed application revision, and does not use the hosted staging project. The separate `test:ecommerce:isolated` command uses the same two arguments for mocked browser fixtures; it is not hosted service acceptance. Review/update the old framework baseline before invoking either against the newer application candidate. These framework startup commands have been inspected, not executed by this handoff publication.

A push may create a new Vercel Preview and run release-branch CI. The already verified deployment below remains the acceptance target until a newer immutable origin and actual health SHA are independently verified. Do not reuse the 3 December passing results for that newer deployment.

## Target and revision

| Field | Value |
|---|---|
| Application repository | https://github.com/varunsidr/Luxury_fashion_ecommerce |
| Candidate branch | `release/v1-candidate-2026-12-01` |
| Recorded application revision | `4e1a3acc31c36499efbb3a71100927fa3480fff1` |
| Latest supplied immutable Preview origin | `https://zeouf-luxury-fashion-ecommerce-r8n1yr9zk.vercel.app` |
| GitHub deployment / successful status | `8201335762` / `23626906478` (independently read; `vercel[bot]`, Preview, exact SHA/origin) |
| Vercel deployment | `dpl_J25SDfPDmfyLaCHyyidKCQriUTFS` |
| Expected application environment | `staging` |
| Expected Supabase project | `dawpwzflpqdfbcfvqykx` |
| Expected Supabase origin | `https://dawpwzflpqdfbcfvqykx.supabase.co` |
| Indexing | Disabled; Preview remains noindex |

The application revision above identifies the existing deployment's recorded source. This handoff and release-CI changes create a later repository commit; they do not prove that a new deployment is ready. Record the framework checkout SHA separately. If testing a deployment created by the next push, obtain its immutable URL and verify `/api/health` against that deployment's actual SHA before collecting revision-specific results. If health reports an older manually pinned `APP_REVISION`, correct the deployment identity and rebuild before claiming the new revision passed. Never silently substitute the public production alias, another Preview, or a branch alias that can move during a run.

## Current result — 3 December 2026

Supabase login completed. The approved transaction committed at 11:44 UTC (17:14 IST), only against project `dawpwzflpqdfbcfvqykx`. Readback independently matched all 408 canonical unique-name products, all metadata/price/image fields and nine size-stock rows across 14 categories, with zero mismatches. Existing name deduplication skips two of the 410 source entries as described below. No production project or application source was changed.

The unchanged 13-case Chromium public smoke then passed **13/13**, one worker and zero retries, in 33.7 seconds. Fresh exact-host hosting cookies remained in memory, app sessions were empty and traces were disabled. Evidence is retained under ignored `test-results/preview-access-2026-12-03-postseed/`; the original 3-pass/10-fail run remains intact.

All **42 existing database-inspector assertions passed** against staging through explicitly targeted read-only Supabase CLI management queries (23 SELECT requests). The existing inspector assertion logic and shared catalog inspector were reused with only their transport adapted. This was not a direct `npm run security:check-db` PostgreSQL connection or independent-transaction acceptance. Eight installed function definitions/hashes and five local migration hashes were also retained for semantic review; hashes alone do not approve a fixture manifest. Evidence: `test-results/staging-seed-2026-12-03/`.

Catalog preparation is complete. The framework still needs baseline/mapping review, its own hosting-cookie support/public GET guards, private PostgreSQL/A-B identities, reviewed run-owned fixtures/cleanup, and any authorized inbox/provider inputs. The earlier missing-login/empty-catalog observations below are historical and superseded by these results; full hosted integration acceptance remains pending.

## Evidence and historical limits

| Observation | Evidence and scope |
|---|---|
| Current Preview responds | Direct unauthenticated requests on 2 December returned HTTP 302 to `https://vercel.com/sso-api` for `/`, `/api/health` and `/robots.txt`, with `X-Robots-Tag: noindex`. After user-authorized CLI login, Vercel inspect reported this immutable deployment Ready and its target Preview. Login protection remains enabled. |
| Verified app health identity | On 2 December at 17:55 UTC (23:25 IST), an authenticated Vercel CLI request independently returned status `ok`, revision `4e1a3acc31c36499efbb3a71100927fa3480fff1`, environment `staging` and project `dawpwzflpqdfbcfvqykx`. This is configured identity/liveness evidence, not database readiness. Earlier user-provided health evidence remains historical. |
| Protected public smoke | The existing 13 Chromium public cases completed with **3 passed, 10 failed**, one worker and zero retries. Homepage/hero links, privacy/terms and admin login rendering passed. All seven populated-collection cases, search, card-to-detail and mobile collection navigation failed because product content was absent. The first failures and screenshots remain under ignored `test-results/preview-access-2026-12-02/`; no assertion was weakened or retried. |
| Public catalog inspection | A separate read-only probe at 18:01 UTC (23:31 IST) observed HTTP 200 with zero rows from staging `products` and `product_size_stock`. An unfiltered public product read with exact count returned `Content-Range: */0`; Women displayed “Showing 0 of 0 products.” This proves zero public visibility, not whether privileged rows exist behind RLS. No hosted seed or data repair ran. |
| Hosted database configuration | Retained 1 December user-provided SQL Editor evidence reports 42 checks: RLS 11/11, RPC access 9/9, storage 2/2 and table grants 20/20. These observations do not replace the complete `security:check-db` inspection or transaction tests. |
| Admin login | User previously confirmed the dashboard opened after login on the latest supplied Preview. This is a user-reported observation, not a current automated auth or mutation result. |
| Current local checks | All three isolated `test:preview-config` cases and `docs:check` passed on 2 December against the recorded candidate. Preview tests use fictional credentials/intercepted services. |
| Local services | Docker Postgres accepts connections and Adminer returned HTTP 200 on port 8080. No ordinary app server was listening on port 3000 when checked. The preview fixture server is temporary. |
| Hosted acceptance | Checkout, account isolation, stock races, uploads/moderation, recovery, actual mail/scheduler and provider acceptance remain unexecuted. Dedicated accounts, fixture manifest and private runner inputs have not been supplied in this checkout. |

Original detailed preparation reports are retained locally under ignored `test-results/staging-setup/`; they include private files and must not be committed wholesale. The table above preserves the shareable observations with their evidence limits. No RTM execution result is promoted by this handoff.

For this run, `vercel curl` created a persistent Protection Bypass for Automation credential on the existing Vercel project. CLI login and the automation credential stay outside Git. Browser access used a newly issued `_vercel_jwt` cookie scoped to the exact immutable Preview host, held in process memory; no application customer/admin authentication was supplied. The ignored run-specific Playwright override disabled traces, retained failure screenshots and JSON results, and preserved the existing public request guard. Default `npm run test:live` still does not authenticate through hosting protection. Revoke the automation credential in Vercel project Deployment Protection settings when it is no longer needed; do not disable project protection to run these checks.

At 18:11 UTC (23:41 IST), a separate private staging admin login returned 200 and GET `/api/admin/products` returned 200 with zero products/size rows. This route uses the selected server service-role client, confirming an empty catalog rather than merely hidden public rows. Only login/session rate-limit counters were touched. Evidence: ignored `test-results/framework-preflight-2026-12-02/admin-catalog-probe.json`.

The user approved the staging-only catalog seed. The 410 source entries contain 408 unique names: the existing seed skips the later Women's Skirt “Atelier Gathered Waist Maxi” and Men's Shirt “Atelier Soft Twill Shirt.” The empty-catalog transaction followed that rule and performed no schema migration or unrelated reset. Local minimal-PostgreSQL execution and nonempty refusal passed; SQL, plan and validation remain under ignored `test-results/framework-preflight-2026-12-02/`. At that preparation stage hosted execution awaited Supabase login; the completed 3 December seed and rerun above supersede that blocker. Direct PostgreSQL invocation and full configured integration acceptance remain pending.

## Inputs for the separate framework

Use [framework-inputs.json](testing/framework-inputs.json) and the schema-valid [staging-preview.example.json](testing/staging-preview.example.json). Production project comparison, run namespace, inbox, evidence and attestation deliberately remain incomplete. The admin `emailEnv` references `ECOMMERCE_ADMIN_USERNAME` because the app accepts a named username. Load that identifier/password privately from ignored `test-results/staging-setup/admin-login.json`; never include values in the packet.

Framework checkout: `C:/Users/varun/Desktop/Personal Projects/Playwright_framework_agentMCP_SelfHealing/pw-mcp-demo`, clean at `77945fa6c517ba9cd19741a16004a156bf3a7740` when inspected. Its reviewed app baseline in `config/ecommerce-project.json` and `specs/ecommerce/requirements/source-baseline.json` is `df94db96826c3226abc77422d2234c7d3db92ea1`, while the deployed target is `4e1a3acc31c36499efbb3a71100927fa3480fff1`. Review the 149-file intervening diff and all 144 current requirements before updating baseline hashes and case/check mappings together; changing a revision string alone bypasses review.

The actual framework checker accepted the example schema offline with an empty credential environment and returned Blocked with 16 checks. Missing runner references do not invalidate the separately verified admin login. Report: ignored `test-results/framework-preflight-2026-12-02/readiness-offline.json`. No readiness attestation or run-owned manifest is fabricated. Production health returned 200 without project/revision identity; `productionProjectRef` remains null pending verification.

| Framework work | Concrete boundary |
|---|---|
| Catalog complete | Verify the existing 408 products/nine size rows/14 categories; do not rerun the empty-catalog seed or reset current stock. Public smoke now passes 13/13; retain both runs. |
| Hosting access | Browser, API and readiness-health need exact-origin Vercel access. Current readiness sends no bypass credential; CLI login alone does not authenticate the framework. Keep credentials in memory, disable credential-bearing traces and never forward hosting cookies to Supabase/GitHub/inbox. |
| Public guards | External `blockEcommerceWrites` rejects mutating methods but not data-changing GET unsubscribe/helper/logout paths. Add those denials before public browsing; retain staging confirmation false in the read-only launcher. |
| Integration inputs | Supply explicit staging PostgreSQL, confirmed dedicated A/B customers, admin references, verified migrations/grants/functions, fresh run-owned UUID manifest and cleanup scope. Broad catalog seeding does not create those fixtures. |
| Runner contracts | App `test:integration` uses `INTEGRATION_*` for a hosted subset. Framework `test:ecommerce:integration` builds disposable loopback Supabase, not this Preview. Neither covers all 17 live families. |
| Service cases | Controlled inbox, real scheduler/mail evidence and bounded provider approval remain absent. External whole-suite readiness requires inbox evidence; partial per-case execution needs deliberate implementation, not a bypassed gate. |

Give the framework this task with the handoff and nonsecret JSON files:

```text
Continue final Zeouf staging acceptance from docs/TEST_FRAMEWORK_HANDOFF.md
and docs/testing/framework-inputs.json in the application workspace.
Use only the recorded immutable Preview, deployed SHA and Supabase project.
Review df94db9..4e1a3ac source/contracts and all 144 requirements before
updating project baseline, hashes, case catalog and check mappings together.
Catalog is seeded and public smoke passes 13/13; verify its existing counts,
do not reseed/reset stock, and retain the first failed smoke report.
Implement exact-host hosting access for browser/API/health, suppress secret-
bearing traces and retain method plus helper/logout/unsubscribe GET guards.
Run offline readiness, then acquire missing private DB/A-B inputs, migration/
function evidence, run-owned manifest and cleanup scope. Do not fabricate
evidence, attestations, integration writes or mail/provider enablement.
Split LIVE_CASE_01..17 into independent Passed/Failed/Blocked cases with
exact revision, role, fixture, persisted-state and cleanup evidence.
Separate local fixtures, disposable local Supabase and actual hosted runs.
Do not modify production, weaken assertions or promote manual RTM results
without reviewing actual execution evidence.
```

## Start the framework

1. Read [BRD.md](BRD.md), [QA_TESTING_GUIDE.md](QA_TESTING_GUIDE.md), [LIVE_ACCEPTANCE.md](LIVE_ACCEPTANCE.md), [INTEGRATION_TESTING.md](INTEGRATION_TESTING.md) and [REQUIREMENTS_TRACEABILITY.csv](REQUIREMENTS_TRACEABILITY.csv) from the selected checkout. Generate separately reported cases for `LIVE_CASE_01` through `LIVE_CASE_17`, mapped to existing requirement/gap IDs. Every case starts Not executed.
2. Arrange authorized Vercel hosting access in the test runner before testing this protected Preview. An SSO redirect is an environment blocker, not a failed storefront assertion. Do not put Vercel credentials/access tokens in Git, chat, screenshots or traces. Hosting access does not authorize an application customer/admin session in the public suite.
3. Once access and deployment identity are verified, run the guarded public smoke with an explicit origin. Preserve its blocked mutating requests, helper/logout/unsubscribe paths, fresh app sessions and zero retries. Keep public results separate from authenticated integration results.
4. For integration cases, supply the private inputs and dedicated A/B identities in the staging guide, review the exact deployment/database/fixture manifest and set the documented run-owned write scope. Missing access, accounts, database connection, fixtures or scope means Blocked for dependent cases. Mail/provider calls additionally require their separate run-specific enablement.
5. Retain the first failed/blocked attempt, per-case evidence, exact deployment identity and cleanup outcome. Review results before changing manual RTM execution fields. A push or a green fixture job does not establish hosted acceptance.

In this application repository (PowerShell):

```powershell
$env:PLAYWRIGHT_BASE_URL = 'https://zeouf-luxury-fashion-ecommerce-r8n1yr9zk.vercel.app'
npm run test:live
```

In the separate `pw-mcp-demo` framework repository (PowerShell):

```powershell
$env:ECOMMERCE_BASE_URL = 'https://zeouf-luxury-fashion-ecommerce-r8n1yr9zk.vercel.app'
npm run test:ecommerce:read-only -- --retries=0
```

These commands do not themselves authenticate through Vercel protection. The second command belongs to the external framework and was not executed from this application repository. Update the explicit origin only after verifying a newer immutable deployment.

Local `.env.local` currently selects a different default Supabase project. Do not treat ordinary `npm run dev`, the Docker catalog database, or the isolated Preview fixture as the hosted staging environment. Preview builds require the separate `NEXT_PUBLIC_SUPABASE_PREVIEW_URL`, `NEXT_PUBLIC_SUPABASE_PREVIEW_ANON_KEY` and server-only `SUPABASE_PREVIEW_SERVICE_ROLE_KEY` namespace; operator `DATABASE_URL` and `INTEGRATION_*` settings remain explicit separate targets.

## Checks triggered by the push

The local DB/build and storefront workflows now run on pushes to `main` and `release/**`, pull requests targeting `main`, and manual dispatch. Requirements checks run on all pushes/pull requests. The storefront job runs purchase/restock/photo checks and UI, catalog, assistant, quality and Preview fixture suites sequentially. CI uses fictional browser services and does not run hosted acceptance or start the separate framework automatically. Inspect the actual remote job outcomes for the pushed SHA.

The external framework can begin coverage planning and local regression work immediately. Protected deployed browsing waits for hosting access; authenticated and state-changing cases additionally wait for their dedicated fixtures and reviewed scope. See the full [staging checklist](INTEGRATION_TESTING.md#staging-setup-checklist) for remaining prerequisites.
