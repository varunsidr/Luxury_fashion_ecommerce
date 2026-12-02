# Test framework handoff

Reviewed 2 December 2026 (Asia/Calcutta). Start here before generating or running deployment tests. This file contains nonsecret target information; credentials belong in the runner's private configuration.

## Target and revision

| Field | Value |
|---|---|
| Application repository | https://github.com/varunsidr/Luxury_fashion_ecommerce |
| Candidate branch | `release/v1-candidate-2026-12-01` |
| Recorded application revision | `4e1a3acc31c36499efbb3a71100927fa3480fff1` |
| Latest supplied immutable Preview origin | `https://zeouf-luxury-fashion-ecommerce-r8n1yr9zk.vercel.app` |
| Expected application environment | `staging` |
| Expected Supabase project | `dawpwzflpqdfbcfvqykx` |
| Expected Supabase origin | `https://dawpwzflpqdfbcfvqykx.supabase.co` |
| Indexing | Disabled; Preview remains noindex |

The application revision above identifies the existing deployment's recorded source. This handoff and release-CI changes create a later repository commit; they do not prove that a new deployment is ready. Record the framework checkout SHA separately. If testing a deployment created by the next push, obtain its immutable URL and verify `/api/health` against that deployment's actual SHA before collecting revision-specific results. If health reports an older manually pinned `APP_REVISION`, correct the deployment identity and rebuild before claiming the new revision passed. Never silently substitute the public production alias, another Preview, or a branch alias that can move during a run.

## Evidence and current limits

| Observation | Evidence and scope |
|---|---|
| Current Preview responds | Direct unauthenticated requests on 2 December returned HTTP 302 to `https://vercel.com/sso-api` for `/`, `/api/health` and `/robots.txt`, with `X-Robots-Tag: noindex`. Hosting access is required before app assertions can run. |
| Earlier app health identity | User-provided JSON from the earlier candidate Preview identified the recorded application revision, `staging` and the expected project. This is historical process/configuration evidence; current protected health has not been independently read. |
| Hosted database configuration | Retained 1 December user-provided SQL Editor evidence reports 42 checks: RLS 11/11, RPC access 9/9, storage 2/2 and table grants 20/20. These observations do not replace the complete `security:check-db` inspection or transaction tests. |
| Admin login | User previously confirmed the dashboard opened after login on the latest supplied Preview. This is a user-reported observation, not a current automated auth or mutation result. |
| Current local checks | All three isolated `test:preview-config` cases and `docs:check` passed on 2 December against the recorded candidate. Preview tests use fictional credentials/intercepted services. |
| Local services | Docker Postgres accepts connections and Adminer returned HTTP 200 on port 8080. No ordinary app server was listening on port 3000 when checked. The preview fixture server is temporary. |
| Hosted acceptance | Checkout, account isolation, stock races, uploads/moderation, recovery, actual mail/scheduler and provider acceptance remain unexecuted. Dedicated accounts, fixture manifest and private runner inputs have not been supplied in this checkout. |

Original detailed preparation reports are retained locally under ignored `test-results/staging-setup/`; they include private files and must not be committed wholesale. The table above preserves the shareable observations with their evidence limits. No RTM execution result is promoted by this handoff.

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
