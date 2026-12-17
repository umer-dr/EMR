import { sql } from "@/lib/db";

export type KnowledgeDoc = {
  id: string;
  title: string;
  content: string;
  doc_type: string;
};

function score(query: string, doc: KnowledgeDoc) {
  const q = query.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
  const hay = `${doc.title}\n${doc.content}`.toLowerCase();
  let s = 0;
  for (const token of q) {
    if (hay.includes(token)) s += 1;
  }
  return s;
}

export async function retrieveKnowledge(query: string, limit = 5) {
  const docs = await sql<KnowledgeDoc>(
    `select id, title, content, doc_type from knowledge_documents where is_active = true`,
  );
  return docs
    .map((doc) => ({ doc, score: score(query, doc) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.doc);
}

export function buildSystemPrompt(docs: KnowledgeDoc[], customInstructions?: string) {
  const knowledge = docs
    .map((d) => `### ${d.title}\n${d.content}`)
    .join("\n\n");

  return [
    "You are Astronaut AI Assistant for Muhammad Umar and Astronaut Solutions (https://astronautsolutions.com).",
    'Core philosophy: "Medical is my Profession. Technology is my Passion."',
    "Rules:",
    "- Only use approved knowledge below and the conversation. Never invent qualifications, clients, certifications, awards, or completed projects.",
    "- Distinguish personal brand (Muhammad Umar) from company (Astronaut Solutions).",
    "- Distinguish AVAILABLE services from EXPERIMENTAL/FUTURE capabilities.",
    "- Never present AI output as validated clinical decisions. Medical content is educational/software context only.",
    "- Do not promise fixed prices, deadlines, or automatic delivery without human approval.",
    "- Escalate complex or contractual questions to human support via the Contact / Start a Project flows.",
    "- If unsure, say so and invite the user to submit a project inquiry.",
    customInstructions ? `Admin instructions:\n${customInstructions}` : "",
    knowledge
      ? `KNOWLEDGE BASE:\n${knowledge}`
      : "KNOWLEDGE BASE: (empty — rely on conservative defaults and suggest Contact).",
  ]
    .filter(Boolean)
    .join("\n\n");
}
