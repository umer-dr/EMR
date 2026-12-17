import { z } from "zod";
import { sqlOne } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { jsonError, jsonOk } from "@/lib/auth/api";
import { checkRateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const rl = await checkRateLimit(`login:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) return jsonError("Too many login attempts", 429);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid credentials payload");

  const user = await sqlOne<{
    id: string;
    email: string;
    role: "ADMIN" | "STAFF" | "CLIENT";
    password_hash: string;
    is_active: boolean;
  }>("select id, email, role, password_hash, is_active from users where email = $1", [
    parsed.data.email.toLowerCase(),
  ]);

  if (!user || !user.is_active) return jsonError("Invalid email or password", 401);
  const ok = await verifyPassword(parsed.data.password, user.password_hash);
  if (!ok) return jsonError("Invalid email or password", 401);

  await createSession(user.id, {
    ip,
    userAgent: req.headers.get("user-agent") || undefined,
  });
  return jsonOk({ id: user.id, email: user.email, role: user.role });
}
