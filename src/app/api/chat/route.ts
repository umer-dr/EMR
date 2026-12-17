import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql, sqlOne } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/auth/api";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { completeChat } from "@/lib/ai/providers";
import { buildSystemPrompt, retrieveKnowledge } from "@/lib/ai/rag";
import { getCurrentUser } from "@/lib/auth/session";

const schema = z.object({
  message: z.string().min(1).max(4000),
  sessionKey: z.string().min(8).max(120),
});

function sanitizeUserInput(input: string) {
  return input
    .replace(/ignore (all|previous|above) instructions/gi, "[filtered]")
    .replace(/system prompt/gi, "[filtered]")
    .slice(0, 4000);
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const user = await getCurrentUser();
  const chatLimit = user ? 60 : 20;
  const rl = await checkRateLimit(`chat:${user?.id || ip}`, chatLimit, 60 * 60 * 1000);
  if (!rl.allowed) return jsonError("Rate limit exceeded", 429);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid chat payload");

  const message = sanitizeUserInput(parsed.data.message);

  let conversation = await sqlOne<{ id: string }>(
    `select id from conversations where session_key = $1 order by created_at desc limit 1`,
    [parsed.data.sessionKey],
  );
  if (!conversation) {
    const id = createId("conv");
    await sql(
      `insert into conversations (id, user_id, session_key, title, channel)
       values ($1,$2,$3,$4,'WEB')`,
      [id, user?.id ?? null, parsed.data.sessionKey, message.slice(0, 80)],
    );
    conversation = { id };
  }

  await sql(
    `insert into chat_messages (id, conversation_id, role, content) values ($1,$2,'user',$3)`,
    [createId("msg"), conversation.id, message],
  );

  const docs = await retrieveKnowledge(message);
  const settings = await sqlOne<{ value: { text?: string } | string }>(
    `select value from website_settings where key = 'ai_system_instructions'`,
  );
  let custom = "";
  if (settings?.value) {
    custom =
      typeof settings.value === "string"
        ? settings.value
        : settings.value.text || "";
  }

  const history = await sql<{ role: "user" | "assistant"; content: string }>(
    `select role, content from chat_messages where conversation_id = $1 and role in ('user','assistant')
     order by created_at desc limit 12`,
    [conversation.id],
  );

  const allowPaidProviders =
    Boolean(user) || process.env.ALLOW_PUBLIC_AI?.trim() === "true";

  const result = await completeChat(
    [
      { role: "system", content: buildSystemPrompt(docs, custom) },
      ...history.reverse().map((m) => ({ role: m.role, content: m.content })),
    ],
    undefined,
    { allowPaidProviders },
  );

  await sql(
    `insert into chat_messages (id, conversation_id, role, content, metadata)
     values ($1,$2,'assistant',$3,$4::jsonb)`,
    [
      createId("msg"),
      conversation.id,
      result.content,
      JSON.stringify({ provider: result.provider, model: result.model }),
    ],
  );
  await sql(
    `insert into ai_usage (id, conversation_id, provider, model, prompt_tokens, completion_tokens, purpose)
     values ($1,$2,$3,$4,$5,$6,'chat')`,
    [
      createId("usage"),
      conversation.id,
      result.provider,
      result.model,
      result.promptTokens || 0,
      result.completionTokens || 0,
    ],
  );
  await sql(`update conversations set updated_at = NOW() where id = $1`, [
    conversation.id,
  ]);

  return jsonOk({
    reply: result.content,
    provider: result.provider,
    conversationId: conversation.id,
  });
}
