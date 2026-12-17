import { getCurrentUser } from "@/lib/auth/session";
import { sql } from "@/lib/db";

export default async function PortalFilesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const files = await sql<{ id: string; filename: string; storage_path: string }>(
    `select fa.id, fa.filename, fa.storage_path
     from file_attachments fa
     left join client_projects cp on cp.id = fa.project_id
     where fa.owner_id = $1 or cp.client_id = $1
     order by fa.created_at desc`,
    [user.id],
  );
  return (
    <div>
      <h1 className="font-display text-3xl text-white">Files</h1>
      <ul className="mt-6 space-y-2">
        {files.map((f) => (
          <li key={f.id}>
            <a href={f.storage_path} className="text-sm text-electric">
              {f.filename}
            </a>
          </li>
        ))}
        {files.length === 0 && <li className="text-sm text-muted">No files yet.</li>}
      </ul>
    </div>
  );
}
