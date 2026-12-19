import type { MetadataRoute } from "next";
import { posts } from "@/data/posts";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...posts.map((p) => ({ url: `${site.url}/${p.slug}`, lastModified: p.date }))];
}
