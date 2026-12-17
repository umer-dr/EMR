export default async function AdminHomePage() {
  const [users, projects, contacts, conversations] = await Promise.all([
    sqlOneCount("select count(*)::int as c from users"),
    sqlOneCount("select count(*)::int as c from client_projects"),
    sqlOneCount("select count(*)::int as c from contact_submissions where status = 'NEW'"),
    sqlOneCount("select count(*)::int as c from conversations"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-white">Website overview</h1>
        <p className="mt-2 text-sm text-muted">
          Content, clients, projects, AI, and operations in one control plane.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Users", users],
          ["Client projects", projects],
          ["New contacts", contacts],
          ["Chat conversations", conversations],
        ].map(([label, value]) => (
          <div key={label as string} className="glass rounded-2xl p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label as string}</p>
            <p className="mt-2 font-display text-3xl text-white">{value as number}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

async function sqlOneCount(query: string) {
  const { sqlOne } = await import("@/lib/db");
  const row = await sqlOne<{ c: number }>(query);
  return row?.c ?? 0;
}
