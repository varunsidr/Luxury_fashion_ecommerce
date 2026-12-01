# Zeouf portfolio v1 completion: architect handoff

Prepared 18 November 2026 (Asia/Calcutta). Intended implementer: Sol.

Status: local portfolio candidate; integration acceptance pending (30 November 2026). See V1_BASELINE.md and V1_RELEASE_REPORT.md for scoped evidence. This document does not establish passing tests, deployed readiness, or new implemented requirements. Existing requirements and historical evidence remain authoritative until reviewed changes update them.

## Assignment

Execute Phases 0–6 in order. Complete all local work and report external acceptance blockers. Inspect the repository before changing it, follow [AGENTS.md](../AGENTS.md), and preserve user changes. Do not infer that historical test results prove the current working copy.

Deliver a maintainable, demonstrably tested portfolio application with reliable regression checks, accurate documentation, useful operational diagnostics, verified public discovery/mobile/accessibility behavior, a separate configured integration suite, and clear release evidence. Payments and fulfillment remain simulated in v1.

Read [BRD.md](BRD.md), [QA_TESTING_GUIDE.md](QA_TESTING_GUIDE.md), [LIVE_ACCEPTANCE.md](LIVE_ACCEPTANCE.md), [architecture.md](../architecture.md), and [README.md](../README.md). Resolve discrepancies against inspected source, retaining historical evidence and unresolved gaps.

## Architecture and scope

Keep Next.js, React, TypeScript, Supabase/Postgres, and the existing assistant integration. Preserve these boundaries:

- Browser carts are untrusted; checkout revalidates price, inventory, and variants.
- Customer authority comes from verified authentication; admin authority is verified server-side.
- Sensitive inventory/order changes remain atomic database operations.
- Assistant recommendations cannot establish purchase facts or reserve inventory.
- Public smoke tests retain mutation guards.
- Missing configuration produces explicit unavailable or blocked outcomes.

Do not introduce a framework rewrite, microservices, another database, a replacement commerce backend, or a new AI provider. Add dependencies only for an identified requirement. Read the relevant installed Next.js guides before framework changes. Verify runtime/dependency support before changing versions; avoid blanket upgrades.

Phases are sequential for implementation and review. If staging inputs block Phase 5 execution, finish the harness and continue independent release preparation. External blockers must remain visible in the final report.

## Phase 0 — Establish an accurate baseline

- [x] Inspect Git status, source, scripts, workflows, requirements, architecture, and live acceptance runbook.
- [x] Maintain this checklist with decisions, completed work, and blockers.
- [x] Correct documentation against source. Investigate the observed discrepancies below; verify they still exist before editing.
- [x] Inventory tests by evidence level: local fixtures, public deployed smoke, configured real-service integration.
- [x] Run documentation checks and establish TypeScript/lint status. Run affected baseline tests when a refactor needs a before/after comparison.

Observed discrepancies from the architect inspection:

- Architecture describes a shared cart; current storage uses account-scoped keys.
- Architecture describes missing product lookup deadlines/loading boundaries; current source includes them.
- BRD API prose describes the retired reset helper as deleting/reseeding.
- BRD prose describes some catalog/review writes as direct browser operations despite documented server routes.
- Historical suite counts and photo descriptions may no longer describe current behavior.

Acceptance: current behavior is distinguished from historical evidence, contradictions are corrected without removing unresolved gaps, and a baseline report identifies failures and environment limits. No requirement becomes Passed because its implementation exists.

## Phase 1 — Make CI cover the actual product

- [x] Update existing pull-request workflows to cover documentation tooling/review, TypeScript, ESLint, purchase/restock SQL regressions, photo audit, storefront/catalog/assistant regressions, and production build.
- [x] Include the assistant suite, currently absent from storefront CI.
- [x] Run browser suites sequentially in a shared checkout because compilation output can conflict. Separate jobs require isolated checkouts/build directories.
- [x] Set bounded job timeouts using measured durations and retain failure artifacts.
- [x] Keep secrets out of fixture jobs; fallback configuration must not count as live integration evidence.
- [x] Review whether the pinned Node runtime remains supported and compatible before changing it.

Acceptance: intended checks exist, assistant failures fail CI, artifact paths do not overwrite other evidence, and relevant local checks pass. Report remote CI status only when actually observed.

## Phase 2 — Add operational diagnostics

- [x] Implement a small server-side diagnostic module for checkout failures/replay outcomes, admin mutation failures, restock batches/retries/parked deliveries, assistant deadlines/provider failures/latency, and catalog lookup failures.
- [x] Prefer a provider-neutral interface using hosting logs initially. External monitoring is optional and disabled without configuration.
- [x] Define bounded event fields: operation, correlation ID, result/error category, duration, and appropriate aggregate counts.
- [x] Exclude credentials, cookies, request bodies, addresses, subscriber emails, unsubscribe tokens, and chat text. Avoid arbitrary URLs and raw provider errors.
- [x] Keep health semantics truthful: process health does not establish database/mail readiness. Use the existing inspector or operator-only preflight for deeper checks.
- [x] Document investigation procedures for checkout failure, restock delivery failure, and provider outage.

Acceptance: representative failures emit useful correlated events; redaction tests exclude sensitive values; logging failure cannot break transactions; disabled external monitoring does not impair the application.

## Phase 3 — Improve maintainability in bounded areas

- [x] Refactor the large admin component by actual domain responsibilities: catalog, inventory, orders, reviews, customers, analytics, and settings as appropriate.
- [x] Centralize shared authentication/navigation/shell concerns and preserve API contracts, deadlines, stale-response protection, and retries.
- [x] Extract incrementally; do not add a global state library without a concrete need.

Acceptance: domains have clear ownership and admin regressions pass. Authentication, unsaved form state, stale requests, and save-error recovery retain their behavior. Any necessary business behavior changes are documented separately from structural refactoring.

## Phase 4 — Finish public discovery and user experience

- [x] Audit existing behavior before adding functionality.
- [x] Establish canonical URL generation using public English routes and a trusted site origin.
- [x] Implement/correct sitemap and robots behavior, excluding private/admin/account/recovery/API routes from discovery as appropriate. Robots directives never replace access control.
- [x] Make preview indexing policy explicit.
- [x] Add truthful product structured data where useful. Preserve demo disclosure; do not advertise simulated checkout as a purchasable commercial offer or invent ratings.
- [x] Bound catalog-backed metadata/sitemap reads and define failure behavior. Do not index fallback products as real live inventory.
- [x] Audit homepage, collection, product, bag, checkout, and assistant at mobile and desktop widths.
- [x] Fix observed keyboard, focus, dialog, contrast, overflow, image, and layout-shift issues.
- [x] Measure before optimizing, focusing on hero media, product images, client JavaScript, and repeated requests.

Acceptance: public URLs/canonicals/sitemap agree; missing products or failed reads do not create misleading indexable content; safely serialized structured data matches visible facts; critical paths work by keyboard at narrow widths. Performance reports identify environment and methodology.

Use Core Web Vitals targets of LCP ≤2.5 seconds, INP ≤200 milliseconds, and CLS ≤0.1 at the 75th percentile, segmented by mobile/desktop. Lab measurements are diagnostics; field compliance requires field evidence. See [Core Web Vitals](https://web.dev/articles/vitals).

## Phase 5 — Implement configured integration acceptance

- [x] Use LIVE_ACCEPTANCE.md as the specification and add a separate opt-in integration configuration/command following repository conventions.
- [x] Require explicit staging origin, identifiable application revision, database/project identity, run-owned fixture manifest, dedicated accounts, migration/configuration checks, and separately enabled mail/provider scenarios.
- [x] Never default this suite to production; preserve the read-only public suite.
- [x] Implement 16 independently reported scenarios across the priorities below; remaining runbook boundaries are explicitly listed in INTEGRATION_TESTING.md.
- [x] Restrict fixture provisioning/cleanup to explicit run-owned resources. Do not revive the retired reset endpoint.

Scenario priorities:

1. Authentication, recovery, and cross-account isolation.
2. Customer/admin authorization and direct database write denial.
3. Authoritative price/variant validation.
4. Checkout lost-response replay and conflicting replay.
5. Independent database sessions competing for the last unit.
6. One-time cancellation stock restoration, including races.
7. Catalog/stock edits interacting with checkout.
8. Review moderation and private-image access.
9. Restock eligibility/retries/unsubscribe/competing workers and controlled inbox delivery.
10. Real-provider assistant grounding/confirmation/stale-stock/account-change behavior.

Acceptance: mocked, local SQL, public, and configured integration evidence stay distinguishable. Concurrency tests use independent sessions. Missing prerequisites produce Blocked, not successful skips. Reports preserve failed attempts and identify revision, environment, case IDs, and redacted evidence. A happy-path case alone cannot pass a whole requirement.

Implement and locally validate the harness even without staging access. Continue independent phases while awaiting external inputs. Ask only for the specific missing environment or authorization needed to execute dependent cases.

## Phase 6 — Prepare the portfolio release

- [x] Refresh screenshots from the final candidate, including the current assistant.
- [x] Update README with quick start, configuration boundaries, architecture overview, demo limits, and evidence links.
- [x] Write a concise engineering case study covering duplicate-order prevention, inventory consistency, account isolation, grounded assistant actions, and failure recovery/verification.
- [x] Produce docs/V1_RELEASE_REPORT.md with candidate commit/working-tree state, checks actually executed, local versus deployed evidence, remaining defects/blockers, deployment/configuration checklist, and rollback considerations.
- [x] Run final appropriate checks after implementation stabilizes.

Acceptance: another developer can follow setup; screenshots represent the candidate and identify fixture/demo data; evidence is traceable to tested source. Changes after final checks trigger relevant checks again. If staging is blocked, label the result **local portfolio candidate; integration acceptance pending**.

## Documentation contract for each phase

Follow AGENTS.md in every change:

1. Inspect affected BRD requirements and source references.
2. Update BRD/QA and other affected documentation.
3. Run `npm run docs:sync`.
4. Record `npm run docs:review -- --summary "Describe the inspected change" --requirements "actual affected IDs"`. Use `--no-functional-change` instead only when appropriate and explain why.
5. Run `npm run docs:check` and appropriate application checks.

Preserve manual matrix fields and archived evidence. Allocate new IDs only after inspecting active/retired IDs. Never weaken the review gate or promote execution statuses without reviewed evidence. This planning document itself adds no implemented routes or behavior; requirements must be updated when implementation begins.

## Execution and reporting

Progress without repeatedly asking permission for routine local work. Keep changes reviewable, record completed phases, and preserve user changes. Do not deploy, push, send real email, or mutate hosted environments without applicable authorization. Report blockers precisely and continue unaffected work. End with files changed, executed checks, unresolved blockers, and the next concrete action.

## Deferred to v2

- Payment-provider sandbox integration with verified webhooks and refunds.
- Cross-device persistent carts.
- Hybrid keyword/semantic search after product-data enrichment and relevance evaluation.
- Visual search, virtual try-on, autonomous purchasing, loyalty, and additional commerce platforms.

Do not begin these during v1 completion. For later design reference: [Stripe webhooks](https://docs.stripe.com/webhooks) and [Supabase hybrid search](https://supabase.com/docs/guides/ai/hybrid-search).

## Progress and blockers

- Phase 0 source/documentation baseline reviewed. Initial browser launch interrupted by a framework advisory; retry: 62 passed, three failures retained for investigation. TypeScript/docs passed; lint has eight baseline warnings.
- Phases 1?4 local implementation complete: CI, diagnostics, admin domain extraction, discovery and observed accessibility/loading fixes. Node 24 selected after official support schedule review; installed Next.js permits >=20.9 and local Node is 24.19.0. Remote CI has not been observed.
- Phase 5: 16 scoped integration scenarios and local safety harness implemented. Hosted execution is blocked on a reviewed INTEGRATION_MANIFEST and explicit hosted-run authorization. Mail/recovery/provider/private-media prerequisites and remaining runbook coverage remain visible in INTEGRATION_TESTING.md.
- Phase 6: README, six current captures/checksums, case study and release report prepared. Final local checks: 242 tests passed, TypeScript/docs/build/photo audit passed; lint zero errors/eight baseline warnings. Production dependencies have zero known audit findings; development audit retains seven moderate findings.
- Input-only validation on this run reported missing INTEGRATION_MANIFEST. Automatic approval review rejected real-run execution because it could mutate hosted services. No hosted writes, live mail/provider acceptance, push or deployment occurred.
- Remaining acceptance: staging execution, remaining runbook cases/manual device/field checks and remote CI observation. The release report lists limits and rollback/deployment prerequisites.
- 1 December release preparation: user confirmed staging does not yet exist and requested the local candidate/setup checklist. Reviewed the diff, fixed staging SQL checkout argument order, added an applied-migration helper regression (purchase suite now 34), and corrected README's missing restock migration step. Revalidation totals 243 passing tests; TypeScript/build/photo/docs pass and lint retains eight warnings. Manual fields for all 138 original requirements and six screenshot checksums are preserved. The release-preparation commit establishes the local candidate; staging setup and hosted acceptance remain pending.
- 1 December Preview follow-up: user supplied an isolated Supabase project reference and approved separate Preview URL/anon/service-key support (OPS-18) across browser/server/image paths. Local revalidation totals 250 passing tests, including seven new namespace/routing/compiled-Preview cases; default/Preview builds and client-bundle secret-sentinel scans pass. Missing Preview credentials never use default values. Requirements now total 144, with all manual fields for the 143 existing rows retained. The follow-up commit supersedes `f9f74b4`; the supplied hosted project's migration/permission state, app deployment and integration acceptance remain unverified.
