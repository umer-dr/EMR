import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/auth/api";
import { analyzeProjectIntake } from "@/lib/ai/project-analysis";
import { checkRateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  title: z.string().min(3).max(160),
  serviceCategory: z.string().max(120).optional(),
  problem: z.string().max(4000).optional(),
  features: z.array(z.string()).max(40).optional(),
  budget: z.string().max(120).optional(),
  deadline: z.string().max(120).optional(),
  references: z.array(z.string().url()).max(10).optional(),
  preferredContact: z.string().max(80).optional(),
  description: z.string().max(8000).optional(),
});

export async function POST(req: Request) {
  const auth = await withAuth(["CLIENT", "ADMIN", "STAFF"]);
  if (auth instanceof Response) return auth;

  const rl = await checkRateLimit(`intake:${auth.user.id}`, 20, 60 * 60 * 1000);
  if (!rl.allowed) return jsonError("Too many project submissions", 429);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid project intake");

  const analysis = await analyzeProjectIntake(parsed.data);
  const id = createId("proj");
  await sql(
    `insert into client_projects
     (id, client_id, title, service_category, problem_statement, features, budget, deadline, references_urls, preferred_contact, brief, complexity, technical_approach, risks, status)
     values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9::jsonb,$10,$11::jsonb,$12,$13,$14::jsonb,'UNDER_REVIEW')`,
    [
      id,
      auth.user.id,
      parsed.data.title,
      parsed.data.serviceCategory || analysis.category,
      parsed.data.problem || parsed.data.description || null,
      JSON.stringify(parsed.data.features || []),
      parsed.data.budget || null,
      parsed.data.deadline || null,
      JSON.stringify(parsed.data.references || []),
      parsed.data.preferredContact || null,
      JSON.stringify({
        ...analysis.brief,
        missingInformation: analysis.missingInformation,
        followUpQuestions: analysis.followUpQuestions,
        technologies: analysis.technologies,
      }),
      analysis.complexity,
      analysis.brief.approach,
      JSON.stringify(analysis.risks),
    ],
  );

  await sql(
    `insert into notifications (id, user_id, title, body, link)
     values ($1,$2,$3,$4,$5)`,
    [
      createId("notif"),
      auth.user.id,
      "Project submitted",
      "Your project is under review. AI drafted a brief for admin approval — no prices committed yet.",
      `/portal/projects/${id}`,
    ],
  );

  return jsonOk({
    id,
    status: "UNDER_REVIEW",
    analysis: {
      category: analysis.category,
      complexity: analysis.complexity,
      missingInformation: analysis.missingInformation,
      followUpQuestions: analysis.followUpQuestions,
      risks: analysis.risks,
      provider: analysis.provider,
    },
  });
}
