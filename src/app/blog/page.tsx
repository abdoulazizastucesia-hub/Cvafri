import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BlogShell } from "@/components/blog/BlogShell";
import { blogListMetadata, formatPostDate, listPosts, postPath, readingMinutes, getPost } from "@/lib/blog";

export const metadata = blogListMetadata();

export default function BlogIndexPage() {
  const posts = listPosts().map((p) => {
    const full = getPost(p.slug)!;
    return { ...p, minutes: readingMinutes(full.body) };
  });

  return (
    <BlogShell>
      <div className="mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-6 sm:pt-32">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Ressources</p>
        <h1 className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[38px]">
          Blog CVafri
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-ink-secondary sm:text-[17px]">
          Conseils concrets pour créer un CV, rédiger une lettre et candidater en Afrique francophone — sans jargon inutile.
        </p>

        <ul className="mt-10 space-y-4">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={postPath(post.slug)}
                className="focus-ring group block rounded-3xl border border-line bg-white p-5 shadow-soft transition-shadow hover:shadow-card sm:p-6"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                  {formatPostDate(post.date)} · {post.minutes} min
                </p>
                <h2 className="mt-2 text-[18px] font-bold tracking-[-0.02em] text-ink group-hover:text-primary sm:text-[20px]">
                  {post.title}
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-secondary">{post.description}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary">
                  Lire l&apos;article <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </BlogShell>
  );
}
