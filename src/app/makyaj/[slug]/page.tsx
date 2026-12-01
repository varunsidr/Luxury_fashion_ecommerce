import ProductStructuredData from "@/components/ProductStructuredData";
import { productRouteMetadata } from '@/lib/productMetadata';
import { findProductByIdOrSlug } from "@/lib/supabase";
import ProductDetailView from "@/components/ProductDetailView";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return productRouteMetadata('makeup', slug);
}

export default async function MakyajSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const normalizedSlug = decodeURIComponent(slug).toLowerCase().trim();

  const product = await findProductByIdOrSlug(normalizedSlug, "makeup");
  if (product) return <><ProductStructuredData product={product} /><ProductDetailView product={product} mainCategory="Makeup" /></>;

  notFound();
}
