import type { MetadataRoute } from "next";
import { indexingEnabled, siteOrigin } from "@/lib/discovery";

export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/checkout", "/orders", "/favorites", "/favorilerim", "/search", "/arama", "/reset-password"] },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
