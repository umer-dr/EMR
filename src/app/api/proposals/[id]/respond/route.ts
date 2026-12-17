import { z } from "zod";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";
import { createId } from "@/lib/ids";

const schema = z.object({
  decision: z.enum(["ACCEPTED", "REJECTED"]),
});

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await withAuth(["CLIENT", "ADMIN"]);
  if (auth instanceof Response) return auth;
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid decision");

  const proposal = await sqlOne<{
    id: string;
    project_id: string;
    status: string;
    client_id: string;
  }>(
    `select p.id, p.project_id, p.status, cp.client_id
     from proposals p join client_projects cp on cp.id = p.project_id
     where p.id = $1`,
    [id],
  );
  if (!proposal) return jsonError("Not found", 404);
  if (auth.user.role === "CLIENT" && proposal.client_id !== auth.user.id) {
    return jsonError("Forbidden", 403);
  }

  await sql(`update proposals set status = $1, updated_at = NOW() where id = $2`, [
    parsed.data.decision,
    id,
  ]);
  if (parsed.data.decision === "ACCEPTED") {
    await sql(
      `update client_projects set status = 'APPROVED', updated_at = NOW() where id = $1`,
      [proposal.project_id],
    );
  }
  await sql(
    `insert into activity_logs (id, actor_id, action, entity_type, entity_id, details)
     values ($1,$2,$3,'proposal',$4,$5::jsonb)`,
    [
      createId("log"),
      auth.user.id,
      `proposal_${parsed.data.decision.toLowerCase()}`,
      id,
      JSON.stringify({ projectId: proposal.project_id }),
    ],
  );
  return jsonOk({ ok: true });
}
