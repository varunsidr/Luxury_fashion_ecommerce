import { test, expect } from "@playwright/test";

test("compiled Preview health identifies the selected project without exposing credentials", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  const data = await response.json();
  expect(data).toMatchObject({ environment: "staging", catalogProject: "preview-fixture" });
  expect(JSON.stringify(data)).not.toMatch(/forbidden|anon-fixture|service-fixture/);
});

test("compiled browser catalog uses only the Preview project and anon key", async ({ page }) => {
  const calls: { host: string; key?: string }[] = [];
  await page.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.hostname === "production-forbidden.invalid" || url.hostname === "preview-fixture.supabase.co") {
      calls.push({ host: url.hostname, key: request.headers()["apikey"] });
      if (url.hostname !== "preview-fixture.supabase.co") return route.abort();
      return route.fulfill({ json: [] });
    }
    return route.continue();
  });
  await page.goto("/women");
  await expect.poll(() => calls.length).toBeGreaterThan(0);
  expect(calls.every(call => call.host === "preview-fixture.supabase.co" && call.key === "preview-anon-fixture")).toBe(true);
  const scripts = await page.locator('script[src^="/_next/"]').evaluateAll(nodes => nodes.map(node => (node as HTMLScriptElement).src));
  for (const script of scripts) {
    const source = await (await page.request.get(script)).text();
    expect(source).not.toContain("forbidden-default-service-fixture");
  }
});

test("compiled Preview cannot use an inherited service key or production image host", async ({ request }) => {
  expect((await request.post("/api/checkout", { data: {} })).status()).toBe(503);
  expect((await request.post("/api/admin/login", { data: { username: "test-admin", password: "ui-test-admin-key" } })).ok()).toBe(true);
  expect((await request.get("/api/admin/products")).status()).toBe(503);
  const image = await request.get("/_next/image", { params: { url: "https://xiunlqsyghlmiedespim.supabase.co/storage/v1/object/public/product-images/fixture.jpg", w: "640", q: "75" } });
  expect(image.status()).toBe(400);
});
