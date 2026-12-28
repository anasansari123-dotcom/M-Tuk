import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Admin desk, traffic console, sign-in and API stay out of search results.
      disallow: [
        "/api/",
        "/login",
        "/traffic",
        "/dashboard",
        "/admins",
        "/audit-logs",
        "/customers",
        "/deletion-requests",
        "/drivers",
        "/live-map",
        "/messages",
        "/notifications",
        "/partners",
        "/payments",
        "/reports",
        "/rides",
        "/settings",
        "/system-status",
        "/traffic-officers",
        "/partner/thanks",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
