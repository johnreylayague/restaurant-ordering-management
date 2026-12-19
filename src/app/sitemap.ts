import type { MetadataRoute } from "next";
import { serverEnv } from "@/lib/env";
import { listIndexablePublicPaths } from "@/features/seo/services/seo.service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = serverEnv.BETTER_AUTH_URL.replace(/\/$/, "");
  const entries = await listIndexablePublicPaths();

  return entries.map((entry) => ({
    url: entry.path === "/" ? baseUrl : `${baseUrl}${entry.path}`,
    lastModified: entry.lastModified,
    changeFrequency: entry.path === "/" || entry.path === "/menu" ? "daily" : "weekly",
    priority: entry.path === "/" ? 1.0 : entry.path === "/menu" ? 0.9 : 0.7,
  }));
}
