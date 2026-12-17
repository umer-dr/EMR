import { z } from "zod";
import { createId } from "@/lib/ids";
import { slugify } from "@/lib/utils";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";

const schema = z.object({
  title: z.string().min(2),
  summary: z.string().min(2),
  description: z.string().min(2),
  status: z
    .enum(["CONCEPT", "IN_DEVELOPMENT", "BETA", "LIVE", "ARCHIVED"])
    .default("IN_DEVELOPMENT"),
  categories: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  isFeatured: z.boolean().optional(),
  demoUrl: z.string().url().optional().or(z.literal("")),
  githubUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const items = await sql(`select * from portfolio_projects order by sort_order asc`);
  return jsonOk({ projects: items });
}

export async function POST(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid project");
  const slugBase = slugify(parsed.data.title);
  const existing = await sqlOne(`select id from portfolio_projects where slug = $1`, [slugBase]);
  const slug = existing ? `${slugBase}-${createId("x").slice(-4)}` : slugBase;
  const id = createId("port");
  await sql(
    `insert into portfolio_projects
     (id, slug, title, summary, description, technologies, features, categories, status, is_featured, demo_url, github_url)
     values ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,$9,$10,$11,$12)`,
    [
      id,
      slug,
      parsed.data.title,
      parsed.data.summary,
      parsed.data.description,
      JSON.stringify(parsed.data.technologies),
      JSON.stringify(parsed.data.features),
      JSON.stringify(parsed.data.categories),
      parsed.data.status,
      parsed.data.isFeatured || false,
      parsed.data.demoUrl || null,
      parsed.data.githubUrl || null,
    ],
  );
  return jsonOk({ id, slug });
}

export async function DELETE(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return jsonError("id required");
  await sql(`delete from portfolio_projects where id = $1`, [id]);
  return jsonOk({ ok: true });
}
