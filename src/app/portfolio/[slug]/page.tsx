export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { sqlOne } from "@/lib/db";

type Project = {
  title: string;
  summary: string;
  problem: string | null;
  solution: string | null;
  description: string;
  technologies: unknown;
  features: unknown;
  status: string;
  demo_url: string | null;
  github_url: string | null;
  case_study: string | null;
};

function parseList(value: unknown): string[] {
  if (Array.isArray(value)) return value as string[];
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as string[];
    } catch {
      return [];
    }
  }
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await sqlOne<Project>(
      `select title, summary from portfolio_projects where slug = $1`,
      [slug],
    );
    if (!project) return { title: "Project" };
    return { title: project.title, description: project.summary };
  } catch {
    return { title: "Project" };
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let project: Project | null = null;
  try {
    project = await sqlOne(
      `select title, summary, problem, solution, description, technologies, features, status, demo_url, github_url, case_study
       from portfolio_projects where slug = $1 and is_published = true`,
      [slug],
    );
  } catch {
    project = null;
  }
  if (!project) notFound();

  const tech = parseList(project.technologies);
  const features = parseList(project.features);

  return (
    <Section eyebrow="Case study" title={project.title} description={project.summary}>
      <p className="mb-6 text-sm text-electric">
        Development status: {project.status.replaceAll("_", " ")}
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <h3 className="font-display text-lg text-white">Problem</h3>
          <p className="mt-2 text-sm text-muted">{project.problem || "—"}</p>
        </div>
        <div className="glass rounded-2xl p-6">
          <h3 className="font-display text-lg text-white">Solution</h3>
          <p className="mt-2 text-sm text-muted">{project.solution || "—"}</p>
        </div>
      </div>
      <p className="mt-8 whitespace-pre-wrap text-sm leading-relaxed text-muted">
        {project.description}
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="font-display text-lg text-white">Technologies</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {tech.map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg text-white">Features</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {features.map((f) => (
              <li key={f}>• {f}</li>
            ))}
          </ul>
        </div>
      </div>
      {project.case_study && (
        <div className="mt-8 glass rounded-2xl p-6">
          <h3 className="font-display text-lg text-white">Case study notes</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{project.case_study}</p>
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        {project.demo_url && (
          <Button href={project.demo_url} variant="secondary">
            Live demo
          </Button>
        )}
        {project.github_url && (
          <Button href={project.github_url} variant="ghost">
            GitHub
          </Button>
        )}
        <Button href="/start-project">Start a similar project</Button>
      </div>
    </Section>
  );
}
