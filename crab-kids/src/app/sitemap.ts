import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const routes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/size-guide`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const shoes = await db.shoe.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    routes.push(
      ...shoes.map((shoe) => ({
        url: `${baseUrl}/shoes/${shoe.slug}`,
        lastModified: shoe.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    );
  } catch {
    // Keep static shop routes available if the database is temporarily unreachable.
  }

  return routes;
}
