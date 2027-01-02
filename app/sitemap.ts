import type { MetadataRoute } from "next";
import { getPortfolioContent } from "@/lib/cms/storage";
import { getSiteUrl } from "@/lib/seo/site-url";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const content = await getPortfolioContent();
  const lastModified = content.meta.updatedAt
    ? new Date(content.meta.updatedAt)
    : new Date();

  const projectRoutes: MetadataRoute.Sitemap = content.projects.map(
    (project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    }),
  );

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectRoutes,
    {
      url: `${baseUrl}/llms.txt`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/llms-full.txt`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];
}
