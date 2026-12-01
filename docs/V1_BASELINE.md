# V1 baseline — 30 November 2026

Inspected candidate: `4c4b797` plus the pre-existing uncommitted v1 plan and requirement review/snapshot changes. This is local source evidence, not deployed acceptance.

- Documentation check: passed, 138 requirements; source review current before implementation.
- TypeScript: no errors from `npx tsc --noEmit`.
- ESLint: zero errors, eight existing warnings (unused values and review image elements).
- Browser regressions: baseline execution in progress; final outcomes belong in the release report.

## Evidence boundaries

`test:purchase` and `test:restock` use isolated PGlite SQL fixtures; they do not establish independent-session concurrency. `test:ui`, `test:catalog` and `test:assistant` use dedicated nonproduction servers with fictional/intercepted services. `test:live` is guarded public browsing and cannot establish persisted authenticated operations. The configured staging integration suite is a separate v1 deliverable. No hosted database, email or provider mutation is authorized by this local implementation run.

## Confirmed source discrepancies

Architecture still describes a browser-wide bag and unbounded product navigation despite account-scoped storage and bounded product lookup/loading/error routes. BRD overview/API prose contains obsolete direct-write and reset descriptions. Historical suite counts are dated evidence, not the current test inventory. Correct these without erasing old evidence or promoting manual execution statuses.

## Confirmed implementation work

Storefront CI omits assistant regressions; build CI uses an unbounded package-downloading readiness helper and lacks a job timeout. There is no shared bounded diagnostic event module, sitemap/robots implementation or v1 release report. AdminApp contains domain views, state and shell in one component. Existing checkout, stock and restock transaction boundaries must survive the work.
