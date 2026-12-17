import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";

const schema = z.object({
  status: z.enum([
    "SUBMITTED",
    "UNDER_REVIEW",
    "REQUIREMENTS_CLARIFICATION",
    "PROPOSAL_SENT",
    "APPROVED",
    "IN_PROGRESS",
    "QUALITY_ASSURANCE",
    "DELIVERED",
    "COMPLETED",
    "CANCELLED",
  ]),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid status");

  const project = await sqlOne<{ id: string; client_id: string }>(
    `select id, client_id from client_projects where id = $1`,
    [id],
  );
  if (!project) return jsonError("Not found", 404);

  await sql(
    `update client_projects set status = $1, updated_at = NOW() where id = $2`,
    [parsed.data.status, id],
  );
  await sql(
    `insert into activity_logs (id, actor_id, action, entity_type, entity_id, details)
     values ($1,$2,'project_status_update','client_project',$3,$4::jsonb)`,
    [
      createId("log"),
      auth.user.id,
      id,
      JSON.stringify({ status: parsed.data.status }),
    ],
  );
  await sql(
    `insert into notifications (id, user_id, title, body, link)
     values ($1,$2,$3,$4,$5)`,
    [
      createId("notif"),
      project.client_id,
      "Project status updated",
      `Status is now ${parsed.data.status.replaceAll("_", " ")}.`,
      `/portal/projects/${id}`,
    ],
  );
  return jsonOk({ ok: true });
}
