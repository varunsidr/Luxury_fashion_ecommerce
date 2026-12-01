import { defineConfig } from "@playwright/test";
import storefront from "./playwright.config";

export default defineConfig({
  ...storefront,
  testMatch: ["quality.spec.ts"],
  timeout: 90_000,
  outputDir: "test-results/quality-local",
});
