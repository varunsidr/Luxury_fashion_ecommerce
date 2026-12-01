import { defineConfig } from "@playwright/test";
import storefront from "./playwright.config";

const server = storefront.webServer;
if (!server || Array.isArray(server)) throw new Error("Expected one isolated fixture server");

export default defineConfig({
  ...storefront,
  testMatch: ["preview-config.spec.ts"],
  outputDir: "test-results/preview-config",
  webServer: {
    ...server,
    env: {
      ...server.env,
      APP_ENVIRONMENT: "staging",
      VERCEL_ENV: "preview",
      NEXT_PUBLIC_SUPABASE_URL: "https://production-forbidden.invalid",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "forbidden-default-anon-fixture",
      SUPABASE_SERVICE_ROLE_KEY: "forbidden-default-service-fixture",
      NEXT_PUBLIC_SUPABASE_PREVIEW_URL: "https://preview-fixture.supabase.co",
      NEXT_PUBLIC_SUPABASE_PREVIEW_ANON_KEY: "preview-anon-fixture",
      // Missing on purpose: server writes must not use the default service key.
      SUPABASE_PREVIEW_SERVICE_ROLE_KEY: "",
    },
  },
});
