# V1 release report — revalidated 1 December 2026

**Local portfolio candidate; integration acceptance pending.** No deployment, push, hosted migration, real email or live-provider acceptance was performed.

## 1 December release preparation

The user confirmed no staging environment exists and requested completion of the local candidate and setup checklist. Reviewed the candidate diff, corrected the staging SQL checkout helper's argument order to match the applied five-argument function, and added a regression through that same helper for persisted price/address/payment, stock and account-scoped replay. README's numbered migration sequence now includes restock delivery. The [staging setup checklist](INTEGRATION_TESTING.md#staging-setup-checklist) covers the ordered environment/deployment/account/manifest preparation and evidence boundaries.

Current reviewed source digest: `b0a2b7658fa8f3009f099d8aee67a98e8706f76ee612672628cad9807c4699f7`. The release-preparation commit containing this addendum establishes the immutable local candidate; obtain its full SHA with `git rev-parse HEAD` immediately after committing, and use that SHA for staging. The ignored local handoff at `test-results/release-2026-12-01-handoff.json` records it after commit. No hosted manifest was fabricated, and no push, deployment, hosted migration, email or provider execution was performed.

Revalidation on local Windows/Node 24/Chromium passed **243 tests**: documentation tooling 13, harness guards 3, purchase SQL 34, restock SQL 8, storefront/admin/diagnostics/discovery 69, catalog 27, assistant 71 and quality 18. The 34-case purchase rerun includes the helper correction after the initial 33-case run. TypeScript, production build (including photo audit), documentation sync/review/check and integration script syntax checks passed. ESLint has zero errors/eight retained warnings. All five manual matrix fields remain identical for the 138 original requirements; there are 143 current requirements. All six retained screenshot checksums match their manifest; their original capture dates remain unchanged.

Logs/exit codes are retained under ignored `test-results/release-2026-12-01-static.*`, `release-2026-12-01-browser-build.*`, `release-2026-12-01-purchase-contract.log`, `release-2026-12-01-harness-final.log` and `release-2026-12-01-integrity.json`. Browser suites ran sequentially against dedicated fictional-service fixture servers. SQL remains single-connection local evidence. No current remote CI, Docker PostgreSQL job, full hosted inspector, live integration, inbox, real device or field performance result is claimed. The hosted boundaries and retained gaps below remain open.

The following November sections preserve the earlier execution and working-tree identity as dated history; they do not describe the final committed candidate's Git state or replace this revalidation.

## Candidate and evidence identity — 30 November snapshot

Base commit: `4c4b7975f27a88a51c4d7121a69ea7424d9ab22d` plus the current uncommitted v1 changes. The pre-existing uncommitted completion plan and documentation review/snapshot changes were retained. This is a working-tree candidate, not an immutable deployed revision. Reviewed source digest: `aded1042c5577eb98f7cb18d69ba1f3b5d8ddfa383f3399817633be6eae17abd`. The source snapshot and last review in `requirements-source-snapshot.json` / `requirements-reviews.json` identify the inspected source fingerprint. Review is not test execution; later changes require affected checks again.

Runtime: local Windows, Node `24.19.0`, Next.js `16.4.5`, Chromium via Playwright. CI uses Node 24 after checking the [official support schedule](https://nodejs.org/en/about/previous-releases). The targeted framework patch addresses the inspected [Next.js advisory](https://github.com/advisories/GHSA-7qx7-33qx-rqx2); no dependency-wide upgrade was attempted.

## Delivered changes

- Corrected account-scoped cart, product deadlines/loading and retired-reset/server-write documentation while retaining old evidence and gaps.
- CI covers documentation/review and local harness checks, TypeScript/ESLint, purchase/restock SQL, photo integrity, sequential UI/catalog/assistant/quality suites and production build. Jobs are bounded and fixture jobs need no live secrets. Remote CI has not been observed.
- Added bounded JSON diagnostics/correlation headers and an operations guide. Checkout RPC results distinguish new orders/replays; older applied versions report unknown until updated. No contact data, chat, credentials, URLs or raw errors are logged.
- Extracted admin domain views/sidebar and a shared lifecycle controller, preserving generations/deadlines, mutation errors, drafts and API contracts. Shared native modals support admin and product size guide.
- Added trusted-origin English canonicals, robots/sitemap, opt-in production indexing, forced preview noindex, private-route headers and escaped demo product JSON-LD without offers/ratings. Sitemap reads at most 1000 real public products within eight seconds and excludes fallback inventory.
- Fixed observed contrast, unnamed review controls, native file-input overflow at 320px and short product-loading footer displacement. Added keyboard/modal, axe, overflow and attributed lab observations at 320/390/1440px.
- Added a staging-only runner with 16 independently reported scenarios, identity/function/fixture checks, separate mail/provider enablement, redacted retained reports and scoped database/private-object cleanup. It implements a scoped subset of the live runbook; it does not certify every requirement.
- Refreshed README/screenshots and added the engineering case study, integration guide and release checklist.

## Checks executed

| Check | Result and scope |
|---|---|
| Documentation synchronization/review/check | Passed; 143 requirements, five new OPS IDs. Review promoted no requirement to Passed. |
| Documentation tooling | 13 passed, isolated temporary fixtures. |
| Integration harness guards | 3 passed without service connections; runner/scenario syntax checks passed. |
| Purchase SQL | 33 passed, isolated PGlite; trusted prices, replay, rollback and inventory/seed invariants. Not independent-session evidence. |
| Restock SQL | 8 passed, isolated PGlite. Not live scheduler/provider/inbox evidence. |
| Storefront/admin/diagnostics/discovery | 69 passed after the loading-space fix. |
| Catalog | 27 passed, dedicated fixture server/intercepted services. |
| Assistant | 71 passed, injected/intercepted services and fictional accounts. |
| Local quality | 18 passed after the loading-space fix; no overflow or axe findings. |
| TypeScript | `npx tsc --noEmit` passed. |
| ESLint | Zero errors, eight retained baseline warnings (unused values and native review image elements). |
| Photo audit + production build | Passed; all 243 replacements verified, 37 high-resolution originals retained, no audit errors. |
| Production dependency audit | Zero known production vulnerabilities; full audit retains seven moderate development findings. |
| Diff/matrix preservation | No whitespace errors; manual IDs/defects/owners/notes retained for all 138 original rows; execution-status changes limited to Needs retest. |

After the broader suites, the product-loading refinement reran storefront/quality/build; the final health-only fallback refinement reran its targeted test, TypeScript and build. Catalog/assistant behavior was unchanged by those refinements.

Logs are ignored local artifacts under `test-results/v1-*.log`. Candidate screenshots and compact lab observations are retained in `screenshots/v1/` with checksums/capture times. There are 242 passing tests across the eight listed suites. The final review/snapshot/log, generated matrix and archived requirement history belong in this change.

Earlier attempts remain part of the assessment: the initial baseline server was interrupted by a framework advisory; its retry had 62 passes/three failures (development overlay intercepting logout and an aborted navigation). The patched candidate passed those checks. Initial quality scans failed all 18 views on contrast/labels, then an intermediate run exposed 320px file-input overflow. A later audit's three assistant failures came from assuming Tab could not leave a nonmodal panel; the explicit composer sequence corrected that test. Attributed desktop product CLS `0.672` identified footer displacement from a short loading boundary, leading to viewport-height reservation and a local regression bound. Failed logs are separate where captured; the intermediate overflow outcome was observed in tool output before its shared local log was overwritten.

## Performance and visual limits

These are unthrottled local development observations with reduced motion and mixed cold/warm compilation, one sample per view/width. They do not establish production percentiles, field Core Web Vitals, INP or WCAG conformance. Final observed CLS was 0, with LCP samples from 180 to 2768 milliseconds. Compact measurements are in `screenshots/v1/lab-observations.json`. Screenshots show illustrative fallback catalog, guest/empty bag and assistant welcome, not completed real-service acceptance. Authenticated checkout, real device keyboards, Firefox/WebKit and screen readers require separate acceptance.

## External blockers and retained gaps

Input-only validation found `INTEGRATION_MANIFEST` missing. Automatic approval review rejected a real integration invocation because ambient configuration could permit hosted database/API mutations. No hosted invocation ran. Prepare/review the isolated staging manifest, deployment revision/project, dedicated identities, storage cleanup permission and fixture scope before requesting hosted-run authorization. Keep credentials in the runner environment, outside chat and Git.

The implemented cases need actual staging execution. Recovery/mail require a controlled inbox/scheduler adapter and separately enabled recipients; real-model cases need an approved provider budget. Review migration application and installed semantics before accepting generated hashes. Remaining runbook boundaries include signup/confirmation policy, signed-image expiry, stock/cancellation-versus-checkout races, restock age/expired leases/backlogs, compound model relevance, held-response identity switches, shared limiter/proxy behavior and manual device/accessibility/performance acceptance. Local results close no historical live finding automatically.

The production build ran locally; the Docker-based PostgreSQL CI job, full hosted inspector and remote GitHub Actions did not run here. Data repair, orphan/historical review media, changed-inventory cancellation reconciliation and catalog completeness remain documented gaps. Payment integration and cross-device carts remain deferred to v2.

## Deployment and rollback checklist

- Establish an immutable candidate commit after diff review; rerun affected checks for subsequent source changes. Deploy only with explicit authorization.
- Verify Node 24, server credentials, named admin/session/limiter secrets, trusted proxy, ordered migrations, storage policies and recovery redirects. Never reapply older checkout definitions after purchase safeguards.
- Apply the current checkout function for replay flags; older versions retain HTTP order ID/total compatibility but report unknown replay diagnostics. Inspect/back up database state before an authorized migration.
- Set the canonical origin, keep staging/preview indexing disabled and enable indexing only on the intended production origin. Validate canonicals/robots/sitemap there.
- Verify scheduler, approved mail sender/recipients and provider budget separately. Health does not prove dependency readiness.
- Execute scoped staging acceptance with independent sessions; retain failures/blocks and inspect cleanup. Reconcile remaining manifest IDs/objects without the retired reset endpoint.
- Roll application code back only to a verified compatible revision. Preserve orders/attempts/inventory and additive safeguards; never restore older RPCs or replenish stock as an application rollback. Recheck authorization/replay/inventory afterward.

Next action after the local candidate commit: provision the isolated staging project/deployment using the [setup checklist](INTEGRATION_TESTING.md#staging-setup-checklist), then prepare and review its real identity/fixture manifest. Hosted acceptance and later deployment remain separately authorized actions.
