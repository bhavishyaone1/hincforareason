import type { Metadata } from "next";
import { SEED_PRODUCTS } from "@/lib/seed";
import { formatExactINR, getEffectivePricePaise } from "@/lib/utils";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://hincforareason.vercel.app";

  if (!product) {
    return {
      title: "Product | HINC",
      description: "Heavyweight streetwear and footwear from HINC.",
    };
  }

  const priceText = formatExactINR(getEffectivePricePaise(product));
  const title = product.seoTitle || `${product.name} — ${priceText} | HINC`;
  const description = product.seoDescription || product.description.slice(0, 155);
  const productUrl = `${siteUrl}/product/${product.slug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: productUrl,
      siteName: "HINC — For A Reason",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailClient slug={slug} />;
}
