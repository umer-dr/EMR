export const dynamic = 'force-dynamic';
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";
import { sql } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/about", "/services", "/portfolio", "/contact", "/blog", "/start-project"].map(
    (path) => ({
      url: absoluteUrl(path || "/"),
      lastModified: new Date(),
    }),
  );

  try {
    const [services, projects, posts] = await Promise.all([
      sql<{ slug: string }>(`select slug from services where is_published = true`),
      sql<{ slug: string }>(`select slug from portfolio_projects where is_published = true`),
      sql<{ slug: string }>(`select slug from blog_posts where is_published = true`),
    ]);
    return [
      ...staticRoutes,
      ...services.map((s) => ({ url: absoluteUrl(`/services/${s.slug}`), lastModified: new Date() })),
      ...projects.map((p) => ({ url: absoluteUrl(`/portfolio/${p.slug}`), lastModified: new Date() })),
      ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: new Date() })),
    ];
  } catch {
    return staticRoutes;
  }
}
