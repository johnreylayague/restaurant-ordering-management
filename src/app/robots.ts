import type { MetadataRoute } from "next";
import { serverEnv } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = serverEnv.BETTER_AUTH_URL.replace(/\/$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/staff",
        "/staff/",
        "/customer",
        "/customer/",
        "/api/",
        "/sign-in",
        "/sign-up",
        "/forbidden",
        "/choose-portal",
        "/no-pages",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
