import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { jsonError, jsonOk } from "@/lib/auth/api";
import { checkRateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(10).max(128),
  fullName: z.string().min(2).max(120),
  company: z.string().max(120).optional(),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const rl = await checkRateLimit(`register:${ip}`, 8, 60 * 60 * 1000);
  if (!rl.allowed) return jsonError("Too many registration attempts", 429);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid registration payload");

  const email = parsed.data.email.toLowerCase();
  const existing = await sqlOne("select id from users where email = $1", [email]);
  if (existing) return jsonError("Email already registered", 409);

  const id = createId("user");
  const passwordHash = await hashPassword(parsed.data.password);
  await sql(
    `insert into users (id, email, password_hash, role, full_name, company, email_verified)
     values ($1,$2,$3,'CLIENT',$4,$5,false)`,
    [id, email, passwordHash, parsed.data.fullName, parsed.data.company || null],
  );
  await sql(
    `insert into user_profiles (user_id) values ($1) on conflict do nothing`,
    [id],
  );
  await createSession(id, { ip, userAgent: req.headers.get("user-agent") || undefined });
  return jsonOk({ id, email, role: "CLIENT" });
}
