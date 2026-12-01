import { canonicalMetadata, indexingEnabled } from "@/lib/discovery";
import { discoveryProducts } from "@/lib/discoveryCatalog";
import ProductListing from "@/components/ProductListing";
import type { Metadata } from "next";

const collection: Metadata = { title: "Bags", description: "Explore bags and accessories at zeouf." };

export default function CantaPage() {
  return <ProductListing mainCategory="Bags" />;
}

export async function generateMetadata(): Promise<Metadata> {
 const enabled = indexingEnabled();
 const available = enabled && (await discoveryProducts()) !== null;
 return { ...collection, ...canonicalMetadata("/bags"), robots: { index: available, follow: enabled } };
}
