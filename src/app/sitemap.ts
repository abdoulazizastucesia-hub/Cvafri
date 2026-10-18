import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const PAGES = ["", "/tarifs", "/inscription", "/connexion", "/contact", "/mentions-legales", "/cgu-cgv", "/confidentialite"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: p ? "monthly" : "weekly", priority: p ? 0.6 : 1 }));
}
