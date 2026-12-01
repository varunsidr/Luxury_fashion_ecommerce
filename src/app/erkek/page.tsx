import { canonicalMetadata, indexingEnabled } from "@/lib/discovery";
import { discoveryProducts } from "@/lib/discoveryCatalog";
import ProductListing from "@/components/ProductListing";
import type { Metadata } from "next";

const collection: Metadata = { title: "Men’s Collection", description: "Explore men’s clothing and new season pieces at zeouf." };

export default function ErkekPage() {
  return <ProductListing mainCategory="Men" />;
}

export async function generateMetadata(): Promise<Metadata> {
 const enabled = indexingEnabled();
 const available = enabled && (await discoveryProducts()) !== null;
 return { ...collection, ...canonicalMetadata("/men"), robots: { index: available, follow: enabled } };
}
