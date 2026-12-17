export const dynamic = 'force-dynamic';
import Link from "next/link";
import { brand } from "@/lib/content/brand";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { HeroScene } from "@/components/three/hero-scene";
import { sql } from "@/lib/db";
import { HomeMotion } from "@/components/home/home-motion";

async function getHomeData() {
  try {
    const [services, projects, posts] = await Promise.all([
      sql<{ title: string; slug: string; category: string; status: string; summary: string }>(
        `select title, slug, category, status, summary from services where is_published = true order by sort_order asc limit 6`,
      ),
      sql<{ title: string; slug: string; summary: string; status: string; categories: unknown }>(
        `select title, slug, summary, status, categories from portfolio_projects where is_published = true order by is_featured desc, sort_order asc limit 4`,
      ),
      sql<{ title: string; slug: string; excerpt: string | null }>(
        `select title, slug, excerpt from blog_posts where is_published = true order by published_at desc nulls last limit 3`,
      ),
    ]);
    return { services, projects, posts };
  } catch {
    return { services: [], projects: [], posts: [] };
  }
}

export default async function HomePage() {
  const { services, projects, posts } = await getHomeData();

  return (
    <>
      <section className="relative isolate min-h-[92vh] overflow-hidden">
        <HeroScene />
        <div className="pointer-events-none absolute inset-0 bg-hero-grid bg-[size:48px_48px] opacity-30" />
        <div className="relative mx-auto flex min-h-[92vh] max-w-6xl flex-col justify-center px-6 py-24">
          <HomeMotion>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-electric">
              {brand.person.name} · {brand.company.name}
            </p>
            <h1 className="max-w-4xl font-display text-4xl font-semibold leading-[1.05] text-white md:text-6xl lg:text-7xl">
              <span className="text-gradient">{brand.person.heroHeadline}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
              {brand.person.heroSupport}
            </p>
            <p className="mt-4 text-sm italic text-white/70">{brand.person.philosophy}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button href="/portfolio">Explore My Work</Button>
              <Button href="/start-project" variant="secondary">
                Start a Project
              </Button>
              <Button href="#assistant-cta" variant="ghost">
                Talk to AI Assistant
              </Button>
            </div>
          </HomeMotion>
        </div>
      </section>

      <Section
        eyebrow="Dual identity"
        title="Personal craft. Company delivery."
        description="Muhammad Umar is the personal brand for expertise and innovation. Astronaut Solutions is the technology company that ships AI, MedTech, and software for clients."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass rounded-3xl p-8">
            <h3 className="font-display text-2xl text-white">{brand.person.name}</h3>
            <p className="mt-3 text-sm text-muted">
              {brand.person.roles.join(" · ")}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/80">{brand.person.vision}</p>
            <Link href="/about" className="mt-6 inline-block text-sm text-electric">
              About the journey →
            </Link>
          </div>
          <div className="glass rounded-3xl p-8">
            <h3 className="font-display text-2xl text-white">{brand.company.name}</h3>
            <p className="mt-3 text-sm text-muted">{brand.company.positioning}</p>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Services span technology, artificial intelligence, MedTech, and digital transformation —
              with clear labels for available vs experimental capabilities.
            </p>
            <a
              href={brand.company.url}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-block text-sm text-electric"
            >
              astronautsolutions.com →
            </a>
          </div>
        </div>
      </Section>

      <Section
        eyebrow="Expertise"
        title="Where medicine meets intelligent software"
        description="Featured service categories from the live catalog. Experimental and future items are marked explicitly."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.length === 0 && (
            <p className="text-sm text-muted">
              Services will appear after database seed. Run <code>npm run seed</code>.
            </p>
          )}
          {services.map((s) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              className="glass group rounded-2xl p-6 transition hover:border-electric/40"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">{s.category}</p>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-electric">
                  {s.status}
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl text-white group-hover:text-electric">
                {s.title}
              </h3>
              <p className="mt-2 text-sm text-muted">{s.summary}</p>
            </Link>
          ))}
        </div>
        <div className="mt-8">
          <Button href="/services" variant="secondary">
            View all services
          </Button>
        </div>
      </Section>

      <Section
        eyebrow="Portfolio"
        title="Featured projects with honest status"
        description="No invented case studies. AnatomIQ and platform work show real development status."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/portfolio/${p.slug}`}
              className="glass rounded-3xl p-7 transition hover:glow-ring"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl text-white">{p.title}</h3>
                <span className="text-xs text-electric">{p.status.replaceAll("_", " ")}</span>
              </div>
              <p className="mt-3 text-sm text-muted">{p.summary}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section
        eyebrow="Process"
        title="From inquiry to delivered work"
        description="AI assists intake and documentation. Humans approve proposals, pricing, and final delivery."
      >
        <ol className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[
            "Submit",
            "AI brief",
            "Human review",
            "Proposal",
            "Build",
            "Deliver",
          ].map((step, i) => (
            <li key={step} className="glass rounded-2xl p-4 text-center">
              <p className="text-xs text-electric">0{i + 1}</p>
              <p className="mt-2 text-sm font-medium text-white">{step}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="assistant-cta"
        eyebrow="Astronaut AI Assistant"
        title="Talk to the platform"
        description="Floating assistant on every page. Grounded in approved knowledge. Escalate to humans anytime."
      >
        <div className="glass flex flex-col items-start gap-4 rounded-3xl p-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-sm text-muted">
            Open the chat button to ask about expertise, services, or portfolio status — or start a structured project intake.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href="/start-project">Start Your Project</Button>
            <Button href="/contact" variant="secondary">
              Contact
            </Button>
          </div>
        </div>
      </Section>

      {posts.length > 0 && (
        <Section eyebrow="Insights" title="Latest articles">
          <div className="grid gap-4 md:grid-cols-3">
            {posts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="glass rounded-2xl p-5">
                <h3 className="font-display text-lg text-white">{post.title}</h3>
                <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
