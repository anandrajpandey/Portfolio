import type { MetadataRoute } from "next";
import { getPortfolioContent } from "@/lib/cms/storage";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://anandrajpandey.netlify.app";
  const content = await getPortfolioContent();

  const projectRoutes: MetadataRoute.Sitemap = content.projects.map(
    (project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    }),
  );

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...projectRoutes,
  ];
}
