import { z } from "zod";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";

const schema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW", "DONE"]).optional(),
  title: z.string().optional(),
  description: z.string().optional(),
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
  if (!parsed.success) return jsonError("Invalid update");

  const task = await sqlOne(`select id from tasks where id = $1`, [id]);
  if (!task) return jsonError("Not found", 404);

  await sql(
    `update tasks set
      status = coalesce($1, status),
      title = coalesce($2, title),
      description = coalesce($3, description),
      updated_at = NOW()
     where id = $4`,
    [
      parsed.data.status || null,
      parsed.data.title || null,
      parsed.data.description || null,
      id,
    ],
  );
  return jsonOk({ ok: true });
}
