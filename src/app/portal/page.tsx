import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { sql } from "@/lib/db";
import { Button } from "@/components/ui/button";

export default async function PortalHomePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [projects, notifications, invoices] = await Promise.all([
    sql<{ id: string; title: string; status: string }>(
      `select id, title, status from client_projects where client_id = $1 order by updated_at desc limit 5`,
      [user.id],
    ),
    sql<{ id: string; title: string; body: string; link: string | null; is_read: boolean }>(
      `select id, title, body, link, is_read from notifications where user_id = $1 order by created_at desc limit 5`,
      [user.id],
    ),
    sql<{ id: string; amount_cents: number; status: string; currency: string }>(
      `select id, amount_cents, status, currency from invoices where client_id = $1 order by created_at desc limit 5`,
      [user.id],
    ),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Overview</h1>
          <p className="mt-2 text-sm text-muted">
            Track requirements, proposals, milestones, and deliverables.
          </p>
        </div>
        <Button href="/start-project">Start Your Project</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Active projects", String(projects.length)],
          ["Notifications", String(notifications.filter((n) => !n.is_read).length)],
          ["Invoices", String(invoices.length)],
        ].map(([label, value]) => (
          <div key={label} className="glass rounded-2xl p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <p className="mt-2 font-display text-3xl text-white">{value}</p>
          </div>
        ))}
      </div>

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl text-white">Projects</h2>
        <div className="mt-4 space-y-3">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/portal/projects/${p.id}`}
              className="flex items-center justify-between rounded-xl border border-white/10 px-4 py-3 text-sm hover:border-electric/40"
            >
              <span className="text-white">{p.title}</span>
              <span className="text-xs text-electric">{p.status.replaceAll("_", " ")}</span>
            </Link>
          ))}
          {projects.length === 0 && (
            <p className="text-sm text-muted">No projects yet.</p>
          )}
        </div>
      </section>

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl text-white">Notifications</h2>
        <ul className="mt-4 space-y-3">
          {notifications.map((n) => (
            <li key={n.id} className="text-sm text-muted">
              <span className="text-white">{n.title}</span> — {n.body}
            </li>
          ))}
          {notifications.length === 0 && (
            <li className="text-sm text-muted">No notifications.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
