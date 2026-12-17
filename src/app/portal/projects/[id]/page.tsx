import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { sql, sqlOne } from "@/lib/db";
import { ProposalActions } from "@/components/portal/proposal-actions";

export default async function PortalProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { id } = await params;

  const project = await sqlOne<{
    id: string;
    title: string;
    status: string;
    problem_statement: string | null;
    brief: unknown;
    complexity: string | null;
    budget: string | null;
    deadline: string | null;
  }>(
    `select id, title, status, problem_statement, brief, complexity, budget, deadline
     from client_projects where id = $1 and client_id = $2`,
    [id, user.id],
  );
  if (!project) notFound();

  const [proposals, tasks, milestones, deliverables, files] = await Promise.all([
    sql(`select * from proposals where project_id = $1 order by created_at desc`, [id]),
    sql(`select * from tasks where project_id = $1 order by created_at desc`, [id]),
    sql(`select * from milestones where project_id = $1 order by sort_order asc`, [id]),
    sql(`select * from deliverables where project_id = $1 order by created_at desc`, [id]),
    sql(`select * from file_attachments where project_id = $1 order by created_at desc`, [id]),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-electric">
          {project.status.replaceAll("_", " ")}
        </p>
        <h1 className="mt-2 font-display text-3xl text-white">{project.title}</h1>
        <p className="mt-3 text-sm text-muted">{project.problem_statement}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass rounded-2xl p-4 text-sm text-muted">
          Complexity: <span className="text-white">{project.complexity || "—"}</span>
        </div>
        <div className="glass rounded-2xl p-4 text-sm text-muted">
          Budget note: <span className="text-white">{project.budget || "—"}</span>
        </div>
        <div className="glass rounded-2xl p-4 text-sm text-muted">
          Deadline note: <span className="text-white">{project.deadline || "—"}</span>
        </div>
      </div>

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl text-white">AI brief (draft)</h2>
        <pre className="mt-3 overflow-auto whitespace-pre-wrap text-xs text-muted">
          {JSON.stringify(project.brief, null, 2)}
        </pre>
      </section>

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl text-white">Proposals</h2>
        <div className="mt-4 space-y-4">
          {proposals.map((p: Record<string, unknown>) => (
            <div key={String(p.id)} className="rounded-2xl border border-white/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-white">{String(p.summary)}</p>
                <span className="text-xs text-electric">{String(p.status)}</span>
              </div>
              <p className="mt-2 text-xs text-muted">Budget: {String(p.proposed_budget || "TBD after approval")}</p>
              {String(p.status) === "SENT" && (
                <ProposalActions proposalId={String(p.id)} />
              )}
            </div>
          ))}
          {proposals.length === 0 && <p className="text-sm text-muted">No proposals yet.</p>}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl text-white">Tasks</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {tasks.map((t: Record<string, unknown>) => (
              <li key={String(t.id)}>
                {String(t.title)} — {String(t.status)}
              </li>
            ))}
            {tasks.length === 0 && <li>No tasks yet.</li>}
          </ul>
        </div>
        <div className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl text-white">Milestones</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {milestones.map((m: Record<string, unknown>) => (
              <li key={String(m.id)}>
                {String(m.title)} — {String(m.status)}
              </li>
            ))}
            {milestones.length === 0 && <li>No milestones yet.</li>}
          </ul>
        </div>
      </section>

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl text-white">Deliverables</h2>
        <ul className="mt-3 space-y-3 text-sm text-muted">
          {deliverables.map((d: Record<string, unknown>) => (
            <li key={String(d.id)} className="rounded-xl border border-white/10 p-3">
              <p className="text-white">{String(d.title)}</p>
              <p className="mt-1">{String(d.description || "")}</p>
              {d.file_path ? (
                <a href={String(d.file_path)} className="mt-2 inline-block text-electric">
                  Download
                </a>
              ) : null}
            </li>
          ))}
          {deliverables.length === 0 && <li>No deliverables yet.</li>}
        </ul>
      </section>

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl text-white">Files</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          {files.map((f: Record<string, unknown>) => (
            <li key={String(f.id)}>
              <a href={String(f.storage_path)} className="text-electric">
                {String(f.filename)}
              </a>
            </li>
          ))}
          {files.length === 0 && <li>No files uploaded.</li>}
        </ul>
      </section>
    </div>
  );
}
