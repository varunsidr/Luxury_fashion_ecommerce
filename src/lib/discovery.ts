import type { Metadata } from "next";
import { getStorefrontSlugForCategory } from "@/lib/categories";
import type { Product } from "@/lib/productTypes";
import { productPhotoSource } from "@/lib/productPhotos";

export function siteOrigin(env: Record<string, string | undefined> = process.env): string | null {
  try {
    const url = new URL(env.NEXT_PUBLIC_SITE_URL ?? "");
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch { return null; }
}

export function indexingEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.SITE_INDEXING === "enabled" && env.VERCEL_ENV !== "preview" && Boolean(siteOrigin(env));
}

export const collectionPaths = ["women", "men", "perfume", "shoes", "bags", "accessories", "makeup",
  "women/dress", "women/blouse", "women/jacket", "women/skirt", "women/trousers", "women/new-arrivals", "women/best-sellers", "women/collection",
  "men/suits", "men/shirts", "men/trousers", "men/jacket", "men/new-arrivals", "men/best-sellers", "men/collection"].map(path => `/${path}`);

export function canonicalMetadata(path: string): Metadata {
  const origin = siteOrigin();
  return origin ? { alternates: { canonical: new URL(path, origin).href } } : {};
}

export function collectionPath(category: string, slug: string): string {
  const aliases: Record<string, Record<string, string>> = {
    women: { elbise: "dress", bluz: "blouse", ceket: "jacket", etek: "skirt", pantolon: "trousers", yeni: "new-arrivals", "cok-satan": "best-sellers", koleksiyon: "collection" },
    men: { takim: "suits", gomlek: "shirts", pantolon: "trousers", ceket: "jacket", yeni: "new-arrivals", "cok-satan": "best-sellers", koleksiyon: "collection" },
  };
  return `/${category}/${aliases[category]?.[slug] ?? slug}`;
}

export function productPath(product: Pick<Product, "category" | "id">): string {
  return `/${getStorefrontSlugForCategory(product.category)}/${encodeURIComponent(product.id)}`;
}

export function sitemapPaths(products: Pick<Product, "id" | "category">[] | null): string[] {
  return [...new Set(["/", "/privacy", "/terms", ...(products ? collectionPaths : []),
    ...(products ?? []).slice(0, 1000).filter(product => collectionPaths.includes(`/${productPath(product).split("/")[1]}`)).map(productPath)])];
}

/** No offers or ratings: the portfolio has simulated payment and no fulfillment. */
export function productStructuredData(product: Product, origin: string) {
  return {
    "@context": "https://schema.org", "@type": "Product",
    name: product.name, category: product.category,
    url: new URL(productPath(product), origin).href,
    description: "Portfolio demonstration. Payments are simulated and no products are shipped.",
    ...(product.image_url ? { image: new URL(productPhotoSource(product.image_url), origin).href } : {}),
  };
}

export function serializeStructuredData(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
