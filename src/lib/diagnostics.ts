/** Bounded operational events. Never pass request data, URLs or raw errors here. */
export type Operation = "checkout" | "admin.catalog" | "admin.upload" | "admin.stock" | "admin.order" | "admin.review" | "restock.batch" | "assistant.chat" | "assistant.confirm" | "catalog.lookup";
export type Outcome = "ok" | "replay" | "invalid" | "denied" | "conflict" | "limited" | "unavailable" | "deadline" | "failed" | "retry" | "parked";
type Counts = Partial<Record<"claimed" | "sent" | "failed" | "skipped" | "retry" | "parked", number>>;
type Sink = (event: Readonly<Record<string, unknown>>) => void;

export function beginDiagnostic(operation: Operation, sink: Sink = event => console.info(JSON.stringify(event))) {
  const started = performance.now();
  const correlationId = crypto.randomUUID();
  return {
    correlationId,
    finish(outcome: Outcome, counts: Counts = {}) {
      // Lookup is also imported by the public adapter; emit only on the server.
      if (typeof window !== "undefined") return;
      try {
        const bounded: Counts = {};
        for (const key of ["claimed", "sent", "failed", "skipped", "retry", "parked"] as const) {
          const value = counts[key];
          if (Number.isSafeInteger(value) && value! >= 0) bounded[key] = Math.min(value!, 1_000_000);
        }
        sink({ event: "operation", operation, correlationId, outcome,
          durationMs: Math.min(86_400_000, Math.max(0, Math.round(performance.now() - started))), ...bounded });
      } catch { /* Diagnostics must never change a transaction outcome. */ }
    },
  };
}

export function statusOutcome(status: number): Outcome {
  if (status < 400) return "ok";
  if (status === 401 || status === 403) return "denied";
  if (status === 409) return "conflict";
  if (status === 429) return "limited";
  if (status === 504) return "deadline";
  if (status === 503) return "unavailable";
  return status < 500 ? "invalid" : "failed";
}

export async function observeResponse(operation: Operation, run: () => Promise<Response>): Promise<Response> {
  const event = beginDiagnostic(operation);
  try {
    const response = await run();
    event.finish(response.ok && operation === "checkout" && response.headers.get("X-Checkout-Replayed") === "true" ? "replay" : statusOutcome(response.status));
    response.headers.set("X-Correlation-ID", event.correlationId);
    return response;
  } catch {
    event.finish("failed");
    return Response.json({ error: "This operation is temporarily unavailable. Please retry." }, {
      status: 503, headers: { "Cache-Control": "no-store", "X-Correlation-ID": event.correlationId },
    });
  }
}
