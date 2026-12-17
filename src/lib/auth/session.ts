import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";

const SESSION_COOKIE = "as_session";
const SESSION_DAYS = 14;

export type AuthUser = {
  id: string;
  email: string;
  role: "ADMIN" | "STAFF" | "CLIENT";
  full_name: string;
  company: string | null;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  userId: string,
  meta?: { ip?: string; userAgent?: string },
) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql(
    `insert into sessions (id, user_id, token_hash, expires_at, ip_address, user_agent)
     values ($1, $2, $3, $4, $5, $6)`,
    [
      createId("sess"),
      userId,
      tokenHash,
      expires.toISOString(),
      meta?.ip ?? null,
      meta?.userAgent ?? null,
    ],
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
  return token;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
  }
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const user = await sqlOne<AuthUser>(
    `select u.id, u.email, u.role, u.full_name, u.company
     from sessions s
     join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > NOW() and u.is_active = true`,
    [hashToken(token)],
  );
  return user;
}

export async function requireUser(roles?: Array<AuthUser["role"]>) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  if (roles && !roles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
