export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import { sql } from "@/lib/db";

export const metadata: Metadata = {
  title: "Insights",
  description: "Articles from Muhammad Umar and Astronaut Solutions.",
};

export default async function BlogPage() {
  let posts: Array<{ slug: string; title: string; excerpt: string | null }> = [];
  try {
    posts = await sql(
      `select slug, title, excerpt from blog_posts where is_published = true order by published_at desc nulls last`,
    );
  } catch {
    posts = [];
  }

  return (
    <Section
      eyebrow="Insights"
      title="Latest articles"
      description="Published posts only. Drafts stay in the admin blog module until approved."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="glass rounded-2xl p-6">
            <h3 className="font-display text-xl text-white">{post.title}</h3>
            <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
          </Link>
        ))}
        {posts.length === 0 && (
          <p className="text-sm text-muted">
            No published articles yet. Create them in Admin → Blog.
          </p>
        )}
      </div>
    </Section>
  );
}
