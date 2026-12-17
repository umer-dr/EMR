export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type AIProviderResult = {
  content: string;
  provider: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
};

export type AIProvider = {
  id: string;
  complete: (messages: ChatMessage[]) => Promise<AIProviderResult>;
};

function stripSecrets(text: string) {
  return text
    .replace(/sk-[a-zA-Z0-9_-]+/g, "[redacted]")
    .replace(/AIza[0-9A-Za-z_-]+/g, "[redacted]");
}

async function openAIComplete(messages: ChatMessage[]): Promise<AIProviderResult> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("OPENAI_API_KEY not configured");
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, messages, temperature: 0.4 }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  return {
    content: stripSecrets(data.choices?.[0]?.message?.content ?? ""),
    provider: "openai",
    model,
    promptTokens: data.usage?.prompt_tokens,
    completionTokens: data.usage?.completion_tokens,
  };
}

async function geminiComplete(messages: ChatMessage[]): Promise<AIProviderResult> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("GEMINI_API_KEY not configured");
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: system ? { parts: [{ text: system }] } : undefined,
        contents,
      }),
    },
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini error: ${res.status} ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  const content =
    data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ??
    "";
  return {
    content: stripSecrets(content),
    provider: "gemini",
    model,
  };
}

export function getConfiguredProvider(): string {
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  return "knowledge";
}

export async function completeChat(
  messages: ChatMessage[],
  preferred?: string,
  options?: { allowPaidProviders?: boolean },
): Promise<AIProviderResult> {
  // Paid LLM calls are opt-in (authenticated sessions or explicit allow flag).
  if (!options?.allowPaidProviders) {
    return knowledgeFallback(messages);
  }

  const order = [
    preferred,
    process.env.AI_PROVIDER?.trim(),
    getConfiguredProvider(),
  ].filter(Boolean) as string[];

  const tried = new Set<string>();
  for (const provider of order) {
    if (tried.has(provider)) continue;
    tried.add(provider);
    try {
      if (provider === "openai") return await openAIComplete(messages);
      if (provider === "gemini") return await geminiComplete(messages);
    } catch (error) {
      console.error(`AI provider ${provider} failed`, error);
    }
  }

  return knowledgeFallback(messages);
}

function knowledgeFallback(messages: ChatMessage[]): AIProviderResult {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const system = messages.find((m) => m.role === "system")?.content ?? "";
  const lower = lastUser.toLowerCase();

  let content =
    "I'm the Astronaut AI Assistant running in knowledge mode (no LLM API key is configured yet). ";

  if (lower.includes("contact") || lower.includes("email") || lower.includes("whatsapp")) {
    content +=
      "You can reach Muhammad Umar / Astronaut Solutions via the Contact page, WhatsApp link on that page, or by starting a project intake. Prefer verified channels listed on the website.";
  } else if (lower.includes("service") || lower.includes("ai") || lower.includes("medtech")) {
    content +=
      "Astronaut Solutions offers Technology, Artificial Intelligence, MedTech, and related digital services. Available vs experimental capabilities are marked on each service page. Browse /services for details.";
  } else if (lower.includes("anatomiq") || lower.includes("portfolio") || lower.includes("project")) {
    content +=
      "AnatomIQ is a featured MedTech initiative currently marked as in development on the portfolio. Project statuses on this site are authoritative—do not assume live production unless a project says LIVE.";
  } else if (lower.includes("price") || lower.includes("cost") || lower.includes("budget")) {
    content +=
      "I cannot promise fixed prices or deadlines without human review. Submit a project brief via Start a Project and an administrator will review before any proposal is sent.";
  } else {
    content +=
      "Ask about Muhammad Umar's professional focus (medicine + technology), Astronaut Solutions services, portfolio status, or start a project intake. I only use approved website knowledge and will not invent credentials or clinical claims.";
  }

  if (system.includes("KNOWLEDGE BASE")) {
    content += "\n\nRelevant knowledge excerpts are available in the system context for this session.";
  }

  return {
    content,
    provider: "knowledge",
    model: "local-fallback",
  };
}
