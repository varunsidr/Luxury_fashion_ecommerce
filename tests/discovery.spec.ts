import { test, expect } from "@playwright/test";
import { indexingEnabled, siteOrigin, productStructuredData, serializeStructuredData, collectionPath, sitemapPaths } from "../src/lib/discovery";
import { GET as health } from "../src/app/api/health/route";

test("discovery rejects untrusted origins and preview indexing; JSON-LD cannot close its script", () => {
  expect(collectionPath("women", "elbise")).toBe("/women/dress");
  expect(sitemapPaths(null)).toEqual(["/", "/privacy", "/terms"]);
  const paths = sitemapPaths([{ id: "fixture", category: "Bags" }, { id: "fixture", category: "Bags" }, { id: "private", category: "admin" }]);
  expect(paths.filter(path => path === "/bags/fixture")).toHaveLength(1);
  expect(paths).not.toContain("/admin/private");
  for (const url of ["javascript:alert(1)", "https://user:secret@example.com", "https://example.com/path", "https://example.com?query=1", "bad"]) expect(siteOrigin({ NEXT_PUBLIC_SITE_URL: url })).toBeNull();
  expect(indexingEnabled({ NEXT_PUBLIC_SITE_URL: "https://example.com", SITE_INDEXING: "enabled", VERCEL_ENV: "preview" })).toBe(false);
  expect(indexingEnabled({ NEXT_PUBLIC_SITE_URL: "https://example.com", SITE_INDEXING: "enabled" })).toBe(true);
  const product = { id: "fixture", name: "</script><script>alert(1)</script>", category: "Bags", price: 100, image_url: "/photo.jpg" };
  const data = productStructuredData(product, "https://example.com");
  expect(data).not.toHaveProperty("offers");
  expect(data).not.toHaveProperty("aggregateRating");
  const text = serializeStructuredData(data);
  expect(text).not.toContain("<");
  expect(JSON.parse(text).name).toBe(product.name);
});

test("health reports bounded nonsecret candidate identity without establishing service readiness", async () => {
  const keys = ["APP_REVISION", "APP_ENVIRONMENT", "NEXT_PUBLIC_SUPABASE_URL", "VERCEL_GIT_COMMIT_SHA"] as const;
  const original = keys.map(key => process.env[key]);
  try {
    process.env.APP_REVISION = "untrusted-secret-value";
    process.env.APP_ENVIRONMENT = "staging";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture-project.supabase.co";
    const response = await health();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const result = await response.json();
    expect(result).toMatchObject({ status: "ok", revision: null, environment: "staging", catalogProject: "fixture-project" });
    expect(JSON.stringify(result)).not.toContain("untrusted-secret-value");
    process.env.APP_REVISION = "a".repeat(40);
    expect((await (await health()).json()).revision).toBe("a".repeat(40));
    process.env.APP_REVISION = "";
    process.env.VERCEL_GIT_COMMIT_SHA = "b".repeat(40);
    expect((await (await health()).json()).revision).toBe("b".repeat(40));
  } finally {
    keys.forEach((key, index) => { if (original[index] === undefined) delete process.env[key]; else process.env[key] = original[index]; });
  }
});

test("local preview blocks indexing and never publishes fallback products in the sitemap", async ({ request, page }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).not.toContain("<loc>");
  await page.goto("/women/7");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "http://localhost:3100/women/7");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await page.locator('script[type="application/ld+json"]').count()).toBe(0);
  expect((await request.get("/admin")).headers()["x-robots-tag"]).toContain("noindex");
});
