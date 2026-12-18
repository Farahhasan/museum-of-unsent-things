import type { MetadataRoute } from "next";
import { COLLECTIONS } from "@/lib/taxonomy";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/museum", "/explore", "/leave", "/collections", "/listening-room", "/letter", "/about", "/a-word", "/confessions"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...COLLECTIONS.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
