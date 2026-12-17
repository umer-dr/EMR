export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import { sql } from "@/lib/db";
import { PortfolioFilters } from "@/components/forms/portfolio-filters";
import { StatusBadge } from "@/components/ui/status-badge";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Projects across AI, MedTech, web, and automation — with real development status.",
};

const CATEGORIES = [
  "AI & ML",
  "MedTech",
  "Web Development",
  "Mobile Apps",
  "Data Science",
  "Blockchain",
  "Automation",
  "UI/UX",
];

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  let projects: Array<{
    slug: string;
    title: string;
    summary: string;
    status: string;
    categories: unknown;
    is_featured: boolean;
  }> = [];
  try {
    projects = await sql(
      `select slug, title, summary, status, categories, is_featured
       from portfolio_projects where is_published = true
       order by is_featured desc, sort_order asc, created_at desc`,
    );
  } catch {
    projects = [];
  }

  const filtered = category
    ? projects.filter((p) => {
        const cats = Array.isArray(p.categories)
          ? (p.categories as string[])
          : (() => {
              try {
                return JSON.parse(String(p.categories)) as string[];
              } catch {
                return [];
              }
            })();
        return cats.includes(category);
      })
    : projects;

  return (
    <Section
      eyebrow="Portfolio"
      title="Selected work & active builds"
      description="Filter by category. AnatomIQ is featured as MedTech in development — status is never overstated."
    >
      <PortfolioFilters categories={CATEGORIES} active={category} />
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {filtered.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.05}>
            <Link
              href={`/portfolio/${p.slug}`}
              className="glass panel-shine block rounded-3xl p-6 transition hover:glow-ring"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl text-white">{p.title}</h3>
                <div className="flex items-center gap-2">
                  {p.is_featured && (
                    <span className="text-[10px] uppercase tracking-wider text-violet-200">
                      Featured
                    </span>
                  )}
                  <StatusBadge status={p.status} />
                </div>
              </div>
              <p className="mt-3 text-sm text-muted">{p.summary}</p>
            </Link>
          </Reveal>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-muted">No projects in this filter. Seed data or clear the filter.</p>
        )}
      </div>
    </Section>
  );
}
