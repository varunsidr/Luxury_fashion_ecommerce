import { test, expect } from "@playwright/test";
import { beginDiagnostic, observeResponse } from "../src/lib/diagnostics";

test("diagnostics discard extra fields and never inspect raw failures", async () => {
  const events: unknown[] = [];
  const diagnostic = beginDiagnostic("restock.batch", event => events.push(event));
  diagnostic.finish("retry", { sent: 3, failed: -1, claimed: Infinity, email: "private@example.invalid", token: "secret" } as never);
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ operation: "restock.batch", outcome: "retry", sent: 3 });
  const serialized = JSON.stringify(events);
  expect(serialized).not.toMatch(/private|secret|email|token|Infinity/);
  const throwing = beginDiagnostic("checkout", () => { throw new Error("sink down"); });
  expect(() => throwing.finish("ok")).not.toThrow();
  const response = await observeResponse("checkout", async () => { throw new Error("secret credentials"); });
  expect(response.status).toBe(503);
  expect(response.headers.get("X-Correlation-ID")).toMatch(/^[0-9a-f-]{36}$/);
  expect(await response.text()).not.toContain("secret");
});
