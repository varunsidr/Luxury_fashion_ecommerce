import { canonicalMetadata, indexingEnabled } from "@/lib/discovery";
import { discoveryProducts } from "@/lib/discoveryCatalog";
import ProductListing from "@/components/ProductListing";
import type { Metadata } from "next";

const collection: Metadata = { title: "Accessories", description: "Explore accessories and finishing pieces at zeouf." };

export default function AksesuarPage() {
  return <ProductListing mainCategory="Accessories" />;
}

export async function generateMetadata(): Promise<Metadata> {
 const enabled = indexingEnabled();
 const available = enabled && (await discoveryProducts()) !== null;
 return { ...collection, ...canonicalMetadata("/accessories"), robots: { index: available, follow: enabled } };
}
