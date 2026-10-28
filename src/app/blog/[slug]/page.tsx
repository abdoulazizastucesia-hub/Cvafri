import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogCta, BlogShell } from "@/components/blog/BlogShell";
import { Markdown } from "@/components/blog/Markdown";
import {
  articleJsonLd,
  blogPostMetadata,
  formatPostDate,
  getPost,
  listPosts,
  postPath,
  readingMinutes,
} from "@/lib/blog";

export function generateStaticParams() {
  return listPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return blogPostMetadata(post);
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const others = listPosts().filter((p) => p.slug !== slug).slice(0, 2);
  const jsonLd = articleJsonLd(post);

  return (
    <BlogShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-6 sm:pt-32">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-secondary">
          <Link href="/blog" className="font-semibold text-primary hover:underline">
            Blog
          </Link>
          <span aria-hidden className="mx-2 text-line">
            /
          </span>
          <span className="text-ink">{post.title}</span>
        </nav>

        <p className="mt-5 font-mono text-xs uppercase tracking-[0.2em] text-primary">
          {formatPostDate(post.date)} · {readingMinutes(post.body)} min de lecture
        </p>
        <h1 className="mt-3 text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[36px]">
          {post.title}
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-ink-secondary sm:text-[17px]">{post.description}</p>

        <div className="mt-8 border-t border-line pt-8">
          <Markdown source={post.body} />
        </div>

        <BlogCta />

        {others.length > 0 && (
          <section className="mt-12 border-t border-line pt-8" aria-labelledby="autres-titre">
            <h2 id="autres-titre" className="text-[18px] font-bold tracking-[-0.02em] text-ink">
              Continuer à lire
            </h2>
            <ul className="mt-4 space-y-3">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link href={postPath(p.slug)} className="focus-ring block rounded-2xl border border-line bg-white px-4 py-3.5 hover:border-primary/40">
                    <span className="font-semibold text-ink">{p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </BlogShell>
  );
}
