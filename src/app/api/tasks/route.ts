import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";

const createSchema = z.object({
  projectId: z.string(),
  title: z.string().min(2),
  description: z.string().optional(),
  assigneeId: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.string().optional(),
  isAiAssisted: z.boolean().optional(),
});

export async function GET(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF", "CLIENT"]);
  if (auth instanceof Response) return auth;
  const projectId = new URL(req.url).searchParams.get("projectId");
  if (!projectId) return jsonError("projectId required");

  if (auth.user.role === "CLIENT") {
    const owned = await sqlOne(
      `select id from client_projects where id = $1 and client_id = $2`,
      [projectId, auth.user.id],
    );
    if (!owned) return jsonError("Forbidden", 403);
  }

  const tasks = await sql(
    `select * from tasks where project_id = $1 order by created_at desc`,
    [projectId],
  );
  return jsonOk({ tasks });
}

export async function POST(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid task");

  const id = createId("task");
  await sql(
    `insert into tasks (id, project_id, title, description, assignee_id, priority, due_date, is_ai_assisted)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      id,
      parsed.data.projectId,
      parsed.data.title,
      parsed.data.description || null,
      parsed.data.assigneeId || null,
      parsed.data.priority,
      parsed.data.dueDate || null,
      parsed.data.isAiAssisted || false,
    ],
  );
  return jsonOk({ id });
}
