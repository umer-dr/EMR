export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import { sql } from "@/lib/db";
import { StatusBadge } from "@/components/ui/status-badge";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Services",
  description: "Technology, AI, MedTech, and digital transformation services from Astronaut Solutions.",
};

export default async function ServicesPage() {
  let services: Array<{
    slug: string;
    title: string;
    category: string;
    summary: string;
    status: string;
  }> = [];
  try {
    services = await sql(
      `select slug, title, category, summary, status from services where is_published = true order by category, sort_order`,
    );
  } catch {
    services = [];
  }

  const grouped = services.reduce<Record<string, typeof services>>((acc, s) => {
    acc[s.category] = acc[s.category] || [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <Section
      eyebrow="Services"
      title="Capabilities with honest availability"
      description="AVAILABLE means ready to engage. EXPERIMENTAL and FUTURE are labeled — never presented as guaranteed shipping capacity."
    >
      <div className="space-y-12">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category}>
            <h2 className="font-display text-2xl text-white">{category}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {items.map((s, i) => (
                <Reveal key={s.slug} delay={i * 0.03}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="glass panel-shine block rounded-2xl p-5 transition hover:border-electric/40 hover:glow-ring"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-lg text-white">{s.title}</h3>
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="mt-2 text-sm text-muted">{s.summary}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
        {services.length === 0 && (
          <p className="text-sm text-muted">Run npm run seed to load the service catalog.</p>
        )}
      </div>
    </Section>
  );
}
