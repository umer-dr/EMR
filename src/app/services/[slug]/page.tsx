export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { sqlOne } from "@/lib/db";

type Service = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  capabilities: string[] | string;
  technologies: string[] | string;
  business_applications: string[] | string;
  faqs: Array<{ q: string; a: string }> | string;
  status: string;
};

function asArray<T>(value: T[] | string): T[] {
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

async function getService(slug: string) {
  return sqlOne<Service>(
    `select slug, title, category, summary, description, capabilities, technologies, business_applications, faqs, status
     from services where slug = $1 and is_published = true`,
    [slug],
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const service = await getService(slug);
    if (!service) return { title: "Service" };
    return { title: service.title, description: service.summary };
  } catch {
    return { title: "Service" };
  }
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let service: Service | null = null;
  try {
    service = await getService(slug);
  } catch {
    service = null;
  }
  if (!service) notFound();

  const capabilities = asArray<string>(service.capabilities);
  const technologies = asArray<string>(service.technologies);
  const apps = asArray<string>(service.business_applications);
  const faqs = asArray<{ q: string; a: string }>(service.faqs);

  return (
    <Section eyebrow={service.category} title={service.title} description={service.summary}>
      <div className="mb-6 inline-flex rounded-full border border-electric/30 px-3 py-1 text-xs text-electric">
        Status: {service.status}
      </div>
      <div className="prose prose-invert max-w-none whitespace-pre-wrap text-sm text-muted">
        {service.description}
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          ["Capabilities", capabilities],
          ["Technologies", technologies],
          ["Business applications", apps],
        ].map(([title, items]) => (
          <div key={title as string} className="glass rounded-2xl p-5">
            <h3 className="font-display text-lg text-white">{title as string}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {(items as string[]).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-10 space-y-4">
        <h3 className="font-display text-2xl text-white">FAQs</h3>
        {faqs.map((faq) => (
          <details key={faq.q} className="glass rounded-xl p-4">
            <summary className="cursor-pointer text-sm font-medium text-white">{faq.q}</summary>
            <p className="mt-2 text-sm text-muted">{faq.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-10">
        <Button href={`/start-project?service=${service.slug}`}>Request This Service</Button>
      </div>
    </Section>
  );
}
