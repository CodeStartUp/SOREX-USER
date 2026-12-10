import type { MetadataRoute } from "next";
import { getAllPublishedProductSlugs } from "@/lib/server-db";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getAllPublishedProductSlugs().catch(() => []);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/enquiry`, changeFrequency: "monthly", priority: 0.2 },
  ];

  return [
    ...staticRoutes,
    ...products.map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
