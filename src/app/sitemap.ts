import type { MetadataRoute } from "next";
import { indexingEnabled, sitemapPaths, siteOrigin } from "@/lib/discovery";
import { discoveryProducts } from "@/lib/discoveryCatalog";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin || !indexingEnabled()) return [];
  const products = await discoveryProducts();
  return sitemapPaths(products).map(path => ({ url: new URL(path, origin).href }));
}
