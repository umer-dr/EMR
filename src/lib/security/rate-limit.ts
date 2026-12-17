import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";

export async function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; remaining: number }> {
  const now = new Date();
  const row = await sqlOne<{
    id: string;
    hits: number;
    window_start: string | Date;
  }>("select id, hits, window_start from rate_limits where bucket_key = $1", [
    bucketKey,
  ]);

  if (!row) {
    await sql(
      "insert into rate_limits (id, bucket_key, hits, window_start) values ($1, $2, 1, $3)",
      [createId("rl"), bucketKey, now.toISOString()],
    );
    return { allowed: true, remaining: limit - 1 };
  }

  const start = new Date(row.window_start).getTime();
  if (now.getTime() - start > windowMs) {
    await sql(
      "update rate_limits set hits = 1, window_start = $1 where id = $2",
      [now.toISOString(), row.id],
    );
    return { allowed: true, remaining: limit - 1 };
  }

  if (row.hits >= limit) {
    return { allowed: false, remaining: 0 };
  }

  await sql("update rate_limits set hits = hits + 1 where id = $1", [row.id]);
  return { allowed: true, remaining: limit - row.hits - 1 };
}
