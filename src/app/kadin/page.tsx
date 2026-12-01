import { canonicalMetadata, indexingEnabled } from "@/lib/discovery";
import { discoveryProducts } from "@/lib/discoveryCatalog";
import ProductListing from "@/components/ProductListing";
import type { Metadata } from "next";

const collection: Metadata = { title: "Women’s Collection", description: "Explore women’s clothing and new season pieces at zeouf." };

export default function KadinPage() {
  return <ProductListing mainCategory="Women" />;
}

export async function generateMetadata(): Promise<Metadata> {
 const enabled = indexingEnabled();
 const available = enabled && (await discoveryProducts()) !== null;
 return { ...collection, ...canonicalMetadata("/women"), robots: { index: available, follow: enabled } };
}
