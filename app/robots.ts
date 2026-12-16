import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // Personal and staff pages are kept out of search results.
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/private", "/reading-list"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
