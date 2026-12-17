import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { sql } from "@/lib/db";

export default async function PortalProjectsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const projects = await sql<{
    id: string;
    title: string;
    status: string;
    service_category: string | null;
    updated_at: string;
  }>(
    `select id, title, status, service_category, updated_at from client_projects where client_id = $1 order by updated_at desc`,
    [user.id],
  );

  return (
    <div>
      <h1 className="font-display text-3xl text-white">Projects</h1>
      <div className="mt-6 space-y-3">
        {projects.map((p) => (
          <Link key={p.id} href={`/portal/projects/${p.id}`} className="glass block rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl text-white">{p.title}</h2>
              <span className="text-xs text-electric">{p.status.replaceAll("_", " ")}</span>
            </div>
            <p className="mt-2 text-sm text-muted">{p.service_category || "General"}</p>
          </Link>
        ))}
        {projects.length === 0 && <p className="text-sm text-muted">No projects yet.</p>}
      </div>
    </div>
  );
}
