import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { pageMetadata, rootSeo } from "@/lib/seo";

export type BlogPostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  file: string;
};

const CONTENT_DIR = join(process.cwd(), "src/content/blog");

function loadIndex(): BlogPostMeta[] {
  const raw = readFileSync(join(CONTENT_DIR, "_index.json"), "utf8");
  return JSON.parse(raw) as BlogPostMeta[];
}

export function listPosts(): BlogPostMeta[] {
  return loadIndex().slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
}

export function getPost(slug: string): (BlogPostMeta & { body: string }) | null {
  const meta = loadIndex().find((p) => p.slug === slug);
  if (!meta) return null;
  const body = readFileSync(join(CONTENT_DIR, meta.file), "utf8");
  return { ...meta, body };
}

export function postPath(slug: string) {
  return `/blog/${slug}`;
}

export function formatPostDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(dt);
}

export function readingMinutes(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function blogListMetadata(): Metadata {
  return pageMetadata({
    title: "Blog — Conseils CV et candidature | CVafri",
    description: "Guides pratiques pour créer un CV, rédiger une lettre de motivation et candidater en Afrique francophone.",
    path: "/blog",
  });
}

export function blogPostMetadata(post: BlogPostMeta): Metadata {
  const path = postPath(post.slug);
  const base = pageMetadata({ title: `${post.title} — CVafri`, description: post.description, path });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: post.date,
      authors: [rootSeo.siteName],
    },
  };
}

export function articleJsonLd(post: BlogPostMeta & { body: string }) {
  const url = `${SITE_URL}${postPath(post.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: "fr-FR",
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: rootSeo.siteName, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: rootSeo.siteName,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icons/icon-192.png` },
    },
    wordCount: post.body.trim().split(/\s+/).filter(Boolean).length,
  };
}
