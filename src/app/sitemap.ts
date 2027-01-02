import type { MetadataRoute } from "next";
import { getCreators, getWorkSlugs } from "@/lib/supabase";
import { getGenresWithCounts } from "@/lib/genre-ranking";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/sale"), lastModified: now, changeFrequency: "hourly", priority: 0.95 },
    { url: absoluteUrl("/sale/today"), lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: absoluteUrl("/sale/ending"), lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: absoluteUrl("/ranking"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/ranking/daily"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/ranking/weekly"), lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: absoluteUrl("/ranking/monthly"), lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: absoluteUrl("/new"), lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: absoluteUrl("/genres"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/creators"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/free"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/sample"), lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: absoluteUrl("/price/under-500"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/price/under-1000"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/terms"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/privacy"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/editorial-policy"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/score-policy"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/takedown"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: absoluteUrl("/report"), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const [works, genres, creators] = await Promise.all([
      getWorkSlugs(20000),
      getGenresWithCounts(),
      getCreators(),
    ]);
    return [
      ...staticPages,
      ...works.map((work) => ({
        url: absoluteUrl(`/work/${work.slug}`),
        lastModified: new Date(work.updated_at ?? work.published_at ?? work.created_at),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...genres
        .filter((genre) => genre.workCount > 0)
        .map((genre) => ({
          url: absoluteUrl(`/genres/${genre.slug}`),
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.6,
        })),
      ...creators.map((creator) => ({
        url: absoluteUrl(`/creators/${creator.slug}`),
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.55,
      })),
    ];
  } catch {
    return staticPages;
  }
}
