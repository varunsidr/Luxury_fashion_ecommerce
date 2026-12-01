# Operational diagnostics

Server operations emit JSON events to hosting logs using `src/lib/diagnostics.ts`. Fields are limited to operation, generated correlation ID, outcome, elapsed milliseconds and approved aggregate counts. HTTP handlers return `X-Correlation-ID` for support correlation. Request bodies, customer/account IDs, addresses, subscriber emails, chat text, credentials, URLs and raw errors are excluded. Sink failures are swallowed. There is no external telemetry service or required monitoring credential.

## Checkout failure

For Preview/staging, first verify the deployment was built with `NEXT_PUBLIC_SUPABASE_PREVIEW_URL`, `NEXT_PUBLIC_SUPABASE_PREVIEW_ANON_KEY` and server-only `SUPABASE_PREVIEW_SERVICE_ROLE_KEY` from the isolated project. `VERCEL_ENV=preview` or `APP_ENVIRONMENT=staging` selects that namespace for browser and application server clients. Missing values do not use inherited default credentials. Health reports the selected project only, never dependency readiness. Rebuild after configuration changes and use the latest candidate revision; a build cannot switch its public project through a runtime-only edit. Operator `DATABASE_URL` and runner `INTEGRATION_*` values remain separate explicit targets.

Find the response correlation ID, then the `checkout` event. `invalid`, `conflict`, `limited` and `denied` distinguish request/stock/replay conflicts, quota and identity denial; `unavailable` or `failed` needs configuration/RPC investigation. Preserve the shopper's same attempt key and unchanged details for retry; never invent another attempt to recover an ambiguous response. Logs do not contain attempt keys or prove whether a commit occurred. Check the scoped order/attempt records using an operator connection; identical successful replays return the original order. `security:check-db` checks applied signatures/grants but is not transaction acceptance.

## Restock delivery failure

Inspect `restock.batch` aggregates for claimed/sent/failed/skipped and retry/parked outcomes. Retry/parked counts describe the worker's classified send attempts; final durable scheduling/parking, including age-based parking at claim time, must be checked in the queue. Verify the external scheduler invocation separately. Missing mail configuration leaves requests queued. Never dump rows, provider payloads, recipient addresses or unsubscribe tokens into logs. Reconcile ambiguous attempts before manual action; provider acceptance does not prove inbox delivery. An all-products worker can affect the whole queue: use only an explicitly authorized isolated staging scope.

## Assistant/provider outage

Use `assistant.chat` or `assistant.confirm` correlation ID and duration. A deadline is 504; unavailable configuration/shared limiter is 503; provider/tool failure is 502; quota is 429. Check configuration presence, limiter RPC and provider status privately. Do not log prompts, messages, tokens or raw SDK errors. Direct comparison/card actions do not require a model key. Confirm is read-only and reserves no stock.

`catalog.lookup` emits only server-side lookup failures/deadlines. Admin catalog/upload/stock/order/review operations use the same status categories. `GET /api/health` remains process liveness only, never database, mail, scheduler or provider readiness. Use the operator inspector and configured integration preflight for deeper checks. Do not interpret a healthy process or an empty log as integration acceptance.
