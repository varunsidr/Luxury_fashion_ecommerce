import ProductStructuredData from "@/components/ProductStructuredData";
import { productRouteMetadata } from '@/lib/productMetadata';
import { findProductByIdOrSlug } from "@/lib/supabase";
import ProductListing from "@/components/ProductListing";
import ProductDetailView from "@/components/ProductDetailView";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/categories";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  return productRouteMetadata('women', slug);
}

export default async function KadinSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const normalizedSlug = decodeURIComponent(slug).toLowerCase().trim();

  // 1. Kategori mi diye kontrol et (Merkezi kütüphaneden)
  const categoryDef = getCategoryBySlug("women", normalizedSlug) ?? getCategoryBySlug("kadin", normalizedSlug);
  
  if (categoryDef) {
    return (
      <ProductListing 
        mainCategory="Women" 
        subCategory={categoryDef.name} 
        subCategorySlug={normalizedSlug}
      />
    );
  }

  // 2. Use findProductByIdOrSlug helper
  const product = await findProductByIdOrSlug(normalizedSlug, "women");
  if (product) return <><ProductStructuredData product={product} /><ProductDetailView product={product} mainCategory="Women" /></>;

  notFound();
}
