import type { Product } from "@/lib/productTypes";
import { isSupabaseConfigured } from "@/lib/supabase";
import { productStructuredData, serializeStructuredData, siteOrigin } from "@/lib/discovery";

export default function ProductStructuredData({ product }: { product: Product }) {
  const origin = siteOrigin();
  if (!origin || !isSupabaseConfigured) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(productStructuredData(product, origin)) }} />;
}
