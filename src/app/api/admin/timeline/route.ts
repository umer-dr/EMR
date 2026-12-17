import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";

const schema = z.object({
  title: z.string().min(2),
  description: z.string().min(2),
  eventType: z.string().default("CAREER"),
});

export async function POST(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid timeline event");
  const max = await sqlOne<{ m: number }>(
    `select coalesce(max(sort_order),0)::int as m from timeline_events`,
  );
  const id = createId("tl");
  await sql(
    `insert into timeline_events (id, title, description, event_type, sort_order)
     values ($1,$2,$3,$4,$5)`,
    [
      id,
      parsed.data.title,
      parsed.data.description,
      parsed.data.eventType,
      (max?.m || 0) + 1,
    ],
  );
  return jsonOk({ id });
}
