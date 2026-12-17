export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui/section";
import { sqlOne } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await sqlOne<{ title: string; excerpt: string | null }>(
      `select title, excerpt from blog_posts where slug = $1 and is_published = true`,
      [slug],
    );
    if (!post) return { title: "Article" };
    return { title: post.title, description: post.excerpt || undefined };
  } catch {
    return { title: "Article" };
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await sqlOne<{ title: string; content: string; excerpt: string | null }>(
    `select title, content, excerpt from blog_posts where slug = $1 and is_published = true`,
    [slug],
  ).catch(() => null);
  if (!post) notFound();

  return (
    <Section eyebrow="Article" title={post.title} description={post.excerpt || undefined}>
      <article className="glass whitespace-pre-wrap rounded-3xl p-8 text-sm leading-relaxed text-muted">
        {post.content}
      </article>
    </Section>
  );
}
