export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import { Section } from "@/components/ui/section";
import { brand } from "@/lib/content/brand";
import { sql } from "@/lib/db";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: `About ${brand.person.name} — medicine and technology journey, expertise, and vision.`,
};

export default async function AboutPage() {
  let timeline: Array<{
    id: string;
    title: string;
    description: string;
    event_type: string;
  }> = [];
  try {
    timeline = await sql(
      `select id, title, description, event_type from timeline_events where is_published = true order by sort_order asc`,
    );
  } catch {
    timeline = [];
  }

  return (
    <>
      <Section
        eyebrow="About"
        title={brand.person.name}
        description={brand.person.vision}
      >
        <div className="glass space-y-6 rounded-3xl p-8">
          <p className="text-lg text-white/90">{brand.person.philosophy}</p>
          <p className="text-sm leading-relaxed text-muted">
            Professional identity: {brand.person.roles.join(" · ")}. Personal achievements,
            company achievements, current capabilities, and future ambitions are kept distinct
            on this platform. Nothing here invents certifications, clients, or completed work.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Current capabilities", "AI apps, software engineering, MedTech software, data science, digital agency delivery via this platform."],
              ["Company", `${brand.company.name} — ${brand.company.positioning}`],
              ["Future vision", "Continue bridging medicine and technology with responsible AI and shippable products."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-white/10 p-4">
                <h3 className="font-display text-lg text-white">{t}</h3>
                <p className="mt-2 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section
        eyebrow="Editable timeline"
        title="Career & mission timeline"
        description="Managed from the administration panel. Seeded entries are starting points — expand with verified milestones only."
      >
        <div className="space-y-4">
          {timeline.map((event) => (
            <article key={event.id} className="glass rounded-2xl p-6">
              <p className="text-xs uppercase tracking-[0.16em] text-electric">
                {event.event_type}
              </p>
              <h3 className="mt-2 font-display text-xl text-white">{event.title}</h3>
              <p className="mt-2 text-sm text-muted">{event.description}</p>
            </article>
          ))}
          {timeline.length === 0 && (
            <p className="text-sm text-muted">No timeline events yet. Seed the database or add them in Admin.</p>
          )}
        </div>
        <div className="mt-8">
          <Button href="/start-project">Work with me</Button>
        </div>
      </Section>
    </>
  );
}
