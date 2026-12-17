import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";

const schema = z.object({
  title: z.string().min(2).max(200),
  content: z.string().min(10).max(50000),
  docType: z.string().max(40).default("GENERAL"),
});

export async function GET() {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const docs = await sql(
    `select id, title, doc_type, is_active, updated_at from knowledge_documents order by updated_at desc`,
  );
  return jsonOk({ documents: docs });
}

export async function POST(req: Request) {
  const auth = await withAuth(["ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid document");
  const id = createId("know");
  await sql(
    `insert into knowledge_documents (id, title, content, doc_type) values ($1,$2,$3,$4)`,
    [id, parsed.data.title, parsed.data.content, parsed.data.docType],
  );
  return jsonOk({ id });
}
