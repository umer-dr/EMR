import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";

const createSchema = z.object({
  projectId: z.string(),
  summary: z.string().min(10),
  scopeOfWork: z.string().min(10),
  deliverables: z.array(z.string()).default([]),
  technicalApproach: z.string().optional(),
  milestones: z.array(z.record(z.string(), z.unknown())).default([]),
  estimatedTimeline: z.string().optional(),
  proposedBudget: z.string().optional(),
  terms: z.string().optional(),
  status: z.enum(["DRAFT", "PENDING_APPROVAL", "SENT"]).default("DRAFT"),
});

export async function GET(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF", "CLIENT"]);
  if (auth instanceof Response) return auth;
  const projectId = new URL(req.url).searchParams.get("projectId");

  if (auth.user.role === "CLIENT") {
    const rows = await sql(
      `select p.* from proposals p
       join client_projects cp on cp.id = p.project_id
       where cp.client_id = $1 ${projectId ? "and p.project_id = $2" : ""}
       order by p.created_at desc`,
      projectId ? [auth.user.id, projectId] : [auth.user.id],
    );
    return jsonOk({ proposals: rows });
  }

  const rows = await sql(
    `select * from proposals ${projectId ? "where project_id = $1" : ""} order by created_at desc`,
    projectId ? [projectId] : [],
  );
  return jsonOk({ proposals: rows });
}

export async function POST(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid proposal");

  const project = await sqlOne<{ id: string; client_id: string }>(
    `select id, client_id from client_projects where id = $1`,
    [parsed.data.projectId],
  );
  if (!project) return jsonError("Project not found", 404);

  const id = createId("prop");
  await sql(
    `insert into proposals
     (id, project_id, summary, scope_of_work, deliverables, technical_approach, milestones, estimated_timeline, proposed_budget, terms, status, created_by, sent_at)
     values ($1,$2,$3,$4,$5::jsonb,$6,$7::jsonb,$8,$9,$10,$11,$12,$13)`,
    [
      id,
      parsed.data.projectId,
      parsed.data.summary,
      parsed.data.scopeOfWork,
      JSON.stringify(parsed.data.deliverables),
      parsed.data.technicalApproach || null,
      JSON.stringify(parsed.data.milestones),
      parsed.data.estimatedTimeline || null,
      parsed.data.proposedBudget || null,
      parsed.data.terms || null,
      parsed.data.status,
      auth.user.id,
      parsed.data.status === "SENT" ? new Date().toISOString() : null,
    ],
  );

  if (parsed.data.status === "SENT") {
    await sql(`update client_projects set status = 'PROPOSAL_SENT', updated_at = NOW() where id = $1`, [
      parsed.data.projectId,
    ]);
    await sql(
      `insert into notifications (id, user_id, title, body, link) values ($1,$2,$3,$4,$5)`,
      [
        createId("notif"),
        project.client_id,
        "Proposal ready",
        "A proposal has been sent for your review.",
        `/portal/projects/${project.id}`,
      ],
    );
  }

  return jsonOk({ id });
}
