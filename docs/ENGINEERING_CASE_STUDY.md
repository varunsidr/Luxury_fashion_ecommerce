# Engineering a trustworthy demo checkout

Zeouf is a Next.js/React portfolio storefront with Supabase authentication, PostgreSQL inventory and a Groq-assisted shopping interface. The engineering goal is to make failures understandable and preserve purchase facts under retries, stale browser data and account changes. Payments and fulfillment are simulated.

## Duplicate orders and inventory

A lost HTTP response can leave the shopper unsure whether an order committed. Checkout stores an account-scoped UUID attempt key and normalized payload in one database transaction with the order. Retrying identical details returns the original order before checking depleted stock. Changed details with the same key conflict. Browser session storage retains the key/digest through a same-tab reload; losing that storage or changing the key can represent a new attempt.

The browser supplies quantities/options, while the server/database establish identity, price and availability. Parent-product-first locks coordinate checkout, stock edits and catalog size changes. Retained sizes keep their quantities, new sizes start at zero, and stale metadata forms cannot replenish inventory. Pre-shipment cancellation restores inventory once under the same transaction boundary; changed option configuration can require reconciliation. Local PGlite tests verify rollback, replay and sequential invariants. Independent PostgreSQL sessions in the opt-in staging runner test competition for the last unit and overlapping cancellation/catalog changes; those cases require actual staging execution before concurrency acceptance.

## Account isolation and grounded assistant actions

Browser bags are scoped to verified account IDs. Signing out clears visible contents; switching accounts restores that account's local bag. Late checkout/assistant responses are guarded against identity changes. Browser storage is untrusted, and no cross-device cart is promised. Customer-owned reads depend on applied RLS, while admin APIs verify a separate signed HttpOnly cookie. Staging checks pair permitted own reads with denied cross-account access so an empty dataset cannot masquerade as isolation evidence.

The model can propose actions but cannot declare purchase facts. Recommendations use catalog tools and checked-in policies; confirmation freshly validates price, options and stock for the signed-in account before the browser adds once to its bag. Confirmation reserves no inventory. Checkout remains authoritative. Missing catalog attributes remain unknown, and a short recommendation cache is explicitly separate from fresh confirmation. Local model/widget fixtures verify deterministic boundaries; real-provider relevance and race behavior require separately scoped acceptance.

## Recovery and operational evidence

Bounded catalog/admin requests, stale-response protection and retained failed drafts make retry recoverable. A shared diagnostic module records generated correlation IDs, status categories, duration and limited counts without contact details, messages, tokens or raw errors. A logging failure cannot change a transaction. Health identifies configured revision/project and process liveness, never service readiness. Restock leases, stable delivery payloads and provider idempotency support retry; permanent or ambiguous deliveries need operator reconciliation, and provider acceptance cannot prove inbox arrival.

The v1 work adds sequential CI coverage, admin domain views, preview-safe discovery, escaped product structured data without commercial offers, and local keyboard/axe/overflow regressions. A reproduced native file-input overflow at 320px was fixed at the control rather than hidden by clipping the page. Native dialogs give the size guide Escape/focus restoration. Test reports distinguish local fixtures, public browsing, configured integration and manual/device evidence. The release report records checks actually executed, initial failures, remaining gaps and the candidate source identity; documentation review does not mark requirements Passed.
