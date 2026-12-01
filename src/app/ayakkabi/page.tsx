import { canonicalMetadata, indexingEnabled } from "@/lib/discovery";
import { discoveryProducts } from "@/lib/discoveryCatalog";
import ProductListing from "@/components/ProductListing";
import type { Metadata } from "next";

const collection: Metadata = { title: "Shoes", description: "Explore shoes and new season styles at zeouf." };

export default function AyakkabiPage() {
  return <ProductListing mainCategory="Shoes" />;
}

export async function generateMetadata(): Promise<Metadata> {
 const enabled = indexingEnabled();
 const available = enabled && (await discoveryProducts()) !== null;
 return { ...collection, ...canonicalMetadata("/shoes"), robots: { index: available, follow: enabled } };
}
