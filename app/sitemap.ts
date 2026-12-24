import type { MetadataRoute } from "next";
import { SEED_ARTICLES, SEED_PRODUCTS } from "@/lib/seed";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://hincforareason.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/shop",
    "/drops",
    "/journal",
    "/about",
    "/contact",
    "/faq",
    "/shipping",
  ];

  const now = new Date();

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: now,
      changeFrequency: route === "" || route === "/shop" ? ("daily" as const) : ("weekly" as const),
      priority: route === "" ? 1 : route === "/shop" || route === "/drops" ? 0.9 : 0.7,
    })),
    ...SEED_PRODUCTS.filter((p) => p.status === "published").map((product) => ({
      url: `${SITE_URL}/product/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...SEED_ARTICLES.filter((a) => a.published).map((article) => ({
      url: `${SITE_URL}/journal/${article.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
