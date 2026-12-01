import { test, expect } from "@playwright/test";
import { getPublicSupabaseConfig, selectPublicSupabaseConfig } from "../src/lib/supabaseConfig";
import { getSupabaseServiceRoleKey } from "../src/lib/supabaseServerConfig";
import { POST as checkout } from "../src/app/api/checkout/route";
import { GET as adminProducts } from "../src/app/api/admin/products/route";
import { GET as health } from "../src/app/api/health/route";
import { signToken } from "../src/lib/adminAuth";

async function environment(values: Record<string, string>, run: () => Promise<void>) {
  const previous = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  Object.assign(process.env, values);
  try { await run(); }
  finally { for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  } }
}

test("public Supabase selection keeps namespaces separate, including partial Preview configuration", () => {
  const defaults = { url: "https://default.invalid", anonKey: "default-anon" };
  const preview = { previewUrl: "https://preview.invalid", previewAnonKey: "preview-anon" };
  expect(selectPublicSupabaseConfig({ ...defaults, ...preview })).toEqual({ preview: false, ...defaults });
  expect(selectPublicSupabaseConfig({ target: "preview", ...defaults, ...preview })).toEqual({ preview: true, url: preview.previewUrl, anonKey: preview.previewAnonKey });
  expect(selectPublicSupabaseConfig({ target: "preview", ...defaults })).toEqual({ preview: true, url: undefined, anonKey: undefined });
  expect(selectPublicSupabaseConfig({ target: "preview", ...defaults, previewUrl: preview.previewUrl }).anonKey).toBeUndefined();
  expect(selectPublicSupabaseConfig({ target: "preview", ...defaults, previewAnonKey: preview.previewAnonKey }).url).toBeUndefined();
});

test("server service-key selection never falls back across namespaces", async () => {
  await environment({ NEXT_PUBLIC_SUPABASE_TARGET: "preview", SUPABASE_SERVICE_ROLE_KEY: "default-service", SUPABASE_PREVIEW_SERVICE_ROLE_KEY: "preview-service" }, async () => {
    expect(getSupabaseServiceRoleKey()).toBe("preview-service");
    expect(getPublicSupabaseConfig()).not.toHaveProperty("serviceRoleKey");
    process.env.SUPABASE_PREVIEW_SERVICE_ROLE_KEY = "";
    expect(getSupabaseServiceRoleKey()).toBe("");
    process.env.NEXT_PUBLIC_SUPABASE_TARGET = "default";
    expect(getSupabaseServiceRoleKey()).toBe("default-service");
    process.env.SUPABASE_SERVICE_ROLE_KEY = "";
    process.env.SUPABASE_PREVIEW_SERVICE_ROLE_KEY = "preview-service";
    expect(getSupabaseServiceRoleKey()).toBe("");
  });
});

const staging = {
  NODE_ENV: "production", NEXT_PUBLIC_SUPABASE_TARGET: "preview",
  NEXT_PUBLIC_SUPABASE_URL: "https://default-forbidden.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "default-forbidden-anon",
  SUPABASE_SERVICE_ROLE_KEY: "default-forbidden-service", NEXT_PUBLIC_SUPABASE_PREVIEW_URL: "https://preview.supabase.co",
  NEXT_PUBLIC_SUPABASE_PREVIEW_ANON_KEY: "preview-anon", SUPABASE_PREVIEW_SERVICE_ROLE_KEY: "preview-service",
  RATE_LIMIT_SECRET: "preview-limiter-secret-at-least-32-characters", ADMIN_SESSION_SECRET: "preview-admin-secret-at-least-32-characters",
};

test("checkout auth, shared limiter and purchase RPC all use Preview URL and matching keys", async () => {
  await environment(staging, async () => {
    const originalFetch = globalThis.fetch;
    const calls: { url: URL; headers: Headers }[] = [];
    globalThis.fetch = async (input, options) => {
      const url = new URL(input instanceof Request ? input.url : String(input));
      const headers = new Headers(options?.headers);
      calls.push({ url, headers });
      expect(url.origin).toBe("https://preview.supabase.co");
      if (url.pathname.endsWith("consume_api_rate_limit")) return Response.json(false);
      if (url.pathname === "/auth/v1/user") return Response.json({ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" });
      if (url.pathname.endsWith("create_checkout_order")) return Response.json({ order_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", total: 1000, replayed: false });
      throw new Error("Unexpected fixture request");
    };
    try {
      const response = await checkout(new Request("https://fixture.invalid/api/checkout", { method: "POST", headers: {
        authorization: "Bearer fixture-user-session", "content-type": "application/json", "idempotency-key": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      }, body: JSON.stringify({ items: [{ id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", quantity: 1 }], shippingAddress: { fullName: "Fixture", phone: "000", address: "Fixture", city: "Fixture", postalCode: "000" }, paymentMethod: "card_demo" }) }));
      expect(response.status).toBe(200);
      expect(calls).toHaveLength(3);
      expect(calls.find(call => call.url.pathname === "/auth/v1/user")?.headers.get("apikey")).toBe("preview-anon");
      for (const call of calls.filter(call => call.url.pathname.includes("/rpc/"))) expect(call.headers.get("apikey")).toBe("preview-service");
    } finally { globalThis.fetch = originalFetch; }
  });
});

test("missing Preview credentials deny customer/admin operations without contacting default services", async () => {
  await environment(staging, async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls++; throw new Error("No service request is allowed"); };
    try {
      for (const missing of ["NEXT_PUBLIC_SUPABASE_PREVIEW_URL", "SUPABASE_PREVIEW_SERVICE_ROLE_KEY"]) {
        const previous = process.env[missing]; process.env[missing] = "";
        expect((await checkout(new Request("https://fixture.invalid/api/checkout", { method: "POST" }))).status).toBe(503);
        const token = signToken({ adminId: "fixture-admin" });
        expect((await adminProducts(new Request("https://fixture.invalid/api/admin/products", { headers: { cookie: `admin_token=${token}` } }))).status).toBe(503);
        if (missing === "NEXT_PUBLIC_SUPABASE_PREVIEW_URL") expect((await (await health()).json()).catalogProject).toBeNull();
        process.env[missing] = previous;
      }
      expect(calls).toBe(0);
    } finally { globalThis.fetch = originalFetch; }
  });
});
