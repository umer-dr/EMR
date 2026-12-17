import { completeChat, type ChatMessage } from "@/lib/ai/providers";
import { buildSystemPrompt, retrieveKnowledge } from "@/lib/ai/rag";

export type IntakePayload = {
  title: string;
  serviceCategory?: string;
  problem?: string;
  features?: string[];
  budget?: string;
  deadline?: string;
  references?: string[];
  preferredContact?: string;
  description?: string;
};

export type AnalysisResult = {
  category: string;
  technologies: string[];
  missingInformation: string[];
  followUpQuestions: string[];
  brief: {
    summary: string;
    scope: string;
    approach: string;
  };
  complexity: "LOW" | "MEDIUM" | "HIGH" | "UNKNOWN";
  risks: string[];
  rawAssistantText: string;
  provider: string;
};

const FALLBACK: Omit<AnalysisResult, "rawAssistantText" | "provider"> = {
  category: "Custom Software",
  technologies: ["To be determined after discovery"],
  missingInformation: [
    "Success criteria",
    "Must-have vs nice-to-have features",
    "Integrations and data sources",
  ],
  followUpQuestions: [
    "Who are the primary users?",
    "Do you have compliance or privacy constraints (e.g., healthcare data)?",
    "Is there an existing system to integrate with?",
  ],
  brief: {
    summary:
      "Structured brief pending human review. AI analysis produced a draft only.",
    scope: "Discovery workshop, requirements clarification, proposal drafting.",
    approach:
      "Human-led scoping with AI-assisted documentation. No fixed price or deadline is committed until admin approval.",
  },
  complexity: "UNKNOWN",
  risks: [
    "Scope ambiguity until clarification",
    "Timeline/budget assumptions not validated",
  ],
};

export async function analyzeProjectIntake(
  intake: IntakePayload,
): Promise<AnalysisResult> {
  const docs = await retrieveKnowledge(
    `${intake.title} ${intake.serviceCategory ?? ""} ${intake.problem ?? ""} ${intake.description ?? ""}`,
  );
  const system = buildSystemPrompt(
    docs,
    "Produce a JSON object only with keys: category, technologies, missingInformation, followUpQuestions, brief (summary, scope, approach), complexity (LOW|MEDIUM|HIGH|UNKNOWN), risks. Do not invent fixed prices or delivery dates.",
  );
  const userContent = JSON.stringify(intake, null, 2);
  const messages: ChatMessage[] = [
    { role: "system", content: system },
    {
      role: "user",
      content: `Analyze this project intake and return JSON only:\n${userContent}`,
    },
  ];

  const result = await completeChat(messages, undefined, {
    allowPaidProviders: true,
  });
  try {
    const match = result.content.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON");
    const parsed = JSON.parse(match[0]) as Partial<AnalysisResult>;
    return {
      category: parsed.category || FALLBACK.category,
      technologies: parsed.technologies || FALLBACK.technologies,
      missingInformation:
        parsed.missingInformation || FALLBACK.missingInformation,
      followUpQuestions: parsed.followUpQuestions || FALLBACK.followUpQuestions,
      brief: {
        summary: parsed.brief?.summary || FALLBACK.brief.summary,
        scope: parsed.brief?.scope || FALLBACK.brief.scope,
        approach: parsed.brief?.approach || FALLBACK.brief.approach,
      },
      complexity: parsed.complexity || FALLBACK.complexity,
      risks: parsed.risks || FALLBACK.risks,
      rawAssistantText: result.content,
      provider: result.provider,
    };
  } catch {
    return {
      ...FALLBACK,
      category: intake.serviceCategory || FALLBACK.category,
      rawAssistantText: result.content,
      provider: result.provider,
    };
  }
}
