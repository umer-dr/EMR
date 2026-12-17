import { sql } from "@/lib/db";
import { AdminProjectActions } from "@/components/admin/admin-project-actions";
import { KnowledgeUploader } from "@/components/admin/knowledge-uploader";
import { ProposalComposer } from "@/components/admin/proposal-composer";
import { TimelineEditor } from "@/components/admin/timeline-editor";

export async function AdminModule({ moduleKey }: { moduleKey: string }) {
  const title = moduleKey.replace(/-/g, " ");

  if (moduleKey === "clients") {
    const clients = await sql(
      `select id, full_name, email, company, created_at from users where role = 'CLIENT' order by created_at desc`,
    );
    return (
      <Shell title="Client management">
        <Table
          headers={["Name", "Email", "Company"]}
          rows={clients.map((c: Record<string, unknown>) => [
            String(c.full_name),
            String(c.email),
            String(c.company || "—"),
          ])}
        />
      </Shell>
    );
  }

  if (moduleKey === "projects") {
    const projects = await sql(
      `select cp.id, cp.title, cp.status, u.full_name as client_name
       from client_projects cp join users u on u.id = cp.client_id
       order by cp.updated_at desc`,
    );
    return (
      <Shell title="Project management">
        <div className="space-y-4">
          {projects.map((p: Record<string, unknown>) => (
            <div key={String(p.id)} className="rounded-2xl border border-white/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-white">{String(p.title)}</p>
                  <p className="text-xs text-muted">
                    {String(p.client_name)} · {String(p.status)}
                  </p>
                </div>
                <AdminProjectActions projectId={String(p.id)} status={String(p.status)} />
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }

  if (moduleKey === "tasks") {
    const tasks = await sql(
      `select t.id, t.title, t.status, t.priority, cp.title as project_title
       from tasks t join client_projects cp on cp.id = t.project_id
       order by t.updated_at desc limit 50`,
    );
    return (
      <Shell title="Task management">
        <Table
          headers={["Task", "Project", "Status", "Priority"]}
          rows={tasks.map((t: Record<string, unknown>) => [
            String(t.title),
            String(t.project_title),
            String(t.status),
            String(t.priority),
          ])}
        />
      </Shell>
    );
  }

  if (moduleKey === "proposals") {
    const projects = await sql(`select id, title from client_projects order by updated_at desc limit 20`);
    const proposals = await sql(`select id, project_id, summary, status, proposed_budget from proposals order by created_at desc limit 20`);
    return (
      <Shell title="Proposal management">
        <ProposalComposer projects={projects as Array<{ id: string; title: string }>} />
        <div className="mt-8">
          <Table
            headers={["Summary", "Status", "Budget"]}
            rows={proposals.map((p: Record<string, unknown>) => [
              String(p.summary),
              String(p.status),
              String(p.proposed_budget || "—"),
            ])}
          />
        </div>
      </Shell>
    );
  }

  if (moduleKey === "portfolio") {
    const items = await sql(
      `select title, slug, status, is_featured, is_published from portfolio_projects order by sort_order asc`,
    );
    return (
      <Shell title="Portfolio management">
        <p className="mb-4 text-sm text-muted">
          Add/edit/delete via API <code>/api/admin/portfolio</code>. Listed below from database.
        </p>
        <Table
          headers={["Title", "Slug", "Status", "Featured", "Published"]}
          rows={items.map((p: Record<string, unknown>) => [
            String(p.title),
            String(p.slug),
            String(p.status),
            String(p.is_featured),
            String(p.is_published),
          ])}
        />
      </Shell>
    );
  }

  if (moduleKey === "services") {
    const items = await sql(
      `select title, category, status, is_published from services order by sort_order asc`,
    );
    return (
      <Shell title="Services management">
        <Table
          headers={["Title", "Category", "Status", "Published"]}
          rows={items.map((s: Record<string, unknown>) => [
            String(s.title),
            String(s.category),
            String(s.status),
            String(s.is_published),
          ])}
        />
      </Shell>
    );
  }

  if (moduleKey === "contacts") {
    const items = await sql(
      `select full_name, email, service_category, status, created_at from contact_submissions order by created_at desc limit 50`,
    );
    return (
      <Shell title="Contact submissions">
        <Table
          headers={["Name", "Email", "Service", "Status"]}
          rows={items.map((c: Record<string, unknown>) => [
            String(c.full_name),
            String(c.email),
            String(c.service_category || "—"),
            String(c.status),
          ])}
        />
      </Shell>
    );
  }

  if (moduleKey === "knowledge") {
    const docs = await sql(
      `select id, title, doc_type, is_active from knowledge_documents order by updated_at desc`,
    );
    return (
      <Shell title="Knowledge base">
        <KnowledgeUploader />
        <div className="mt-8">
          <Table
            headers={["Title", "Type", "Active"]}
            rows={docs.map((d: Record<string, unknown>) => [
              String(d.title),
              String(d.doc_type),
              String(d.is_active),
            ])}
          />
        </div>
      </Shell>
    );
  }

  if (moduleKey === "chatbot") {
    const usage = await sql(
      `select provider, count(*)::int as c from ai_usage group by provider order by c desc`,
    );
    const conversations = await sql(
      `select id, title, channel, updated_at from conversations order by updated_at desc limit 20`,
    );
    return (
      <Shell title="AI chatbot management">
        <p className="text-sm text-muted">
          Providers: OpenAI / Gemini via secrets. Fallback knowledge mode works without keys.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Table
            headers={["Provider", "Events"]}
            rows={usage.map((u: Record<string, unknown>) => [String(u.provider), String(u.c)])}
          />
          <Table
            headers={["Conversation", "Channel"]}
            rows={conversations.map((c: Record<string, unknown>) => [
              String(c.title || c.id),
              String(c.channel),
            ])}
          />
        </div>
      </Shell>
    );
  }

  if (moduleKey === "content") {
    const events = await sql(
      `select id, title, description, event_type, sort_order from timeline_events order by sort_order asc`,
    );
    return (
      <Shell title="Content management">
        <TimelineEditor
          events={
            events as Array<{
              id: string;
              title: string;
              description: string;
              event_type: string;
              sort_order: number;
            }>
          }
        />
      </Shell>
    );
  }

  if (moduleKey === "analytics") {
    const rows = await sql(
      `select action, count(*)::int as c from activity_logs group by action order by c desc limit 20`,
    );
    return (
      <Shell title="Analytics and reporting">
        <Table
          headers={["Action", "Count"]}
          rows={rows.map((r: Record<string, unknown>) => [String(r.action), String(r.c)])}
        />
      </Shell>
    );
  }

  if (moduleKey === "users") {
    const users = await sql(
      `select full_name, email, role, is_active from users order by created_at desc`,
    );
    return (
      <Shell title="User permissions">
        <Table
          headers={["Name", "Email", "Role", "Active"]}
          rows={users.map((u: Record<string, unknown>) => [
            String(u.full_name),
            String(u.email),
            String(u.role),
            String(u.is_active),
          ])}
        />
      </Shell>
    );
  }

  if (moduleKey === "settings" || moduleKey === "seo") {
    const settings = await sql(`select key, value from website_settings order by key`);
    return (
      <Shell title={moduleKey === "seo" ? "SEO settings" : "Website settings"}>
        <pre className="overflow-auto rounded-2xl border border-white/10 p-4 text-xs text-muted">
          {JSON.stringify(settings, null, 2)}
        </pre>
      </Shell>
    );
  }

  if (moduleKey === "blog") {
    const posts = await sql(
      `select title, slug, is_published, published_at from blog_posts order by created_at desc`,
    );
    return (
      <Shell title="Blog management">
        <Table
          headers={["Title", "Slug", "Published"]}
          rows={posts.map((p: Record<string, unknown>) => [
            String(p.title),
            String(p.slug),
            String(p.is_published),
          ])}
        />
      </Shell>
    );
  }

  if (moduleKey === "testimonials") {
    const items = await sql(
      `select author_name, author_company, is_verified, is_published from testimonials order by sort_order`,
    );
    return (
      <Shell title="Testimonials">
        <p className="mb-4 text-sm text-muted">
          Only publish genuine testimonials. Seed includes none by default.
        </p>
        <Table
          headers={["Author", "Company", "Verified", "Published"]}
          rows={items.map((t: Record<string, unknown>) => [
            String(t.author_name),
            String(t.author_company || "—"),
            String(t.is_verified),
            String(t.is_published),
          ])}
        />
      </Shell>
    );
  }

  return (
    <Shell title={title}>
      <p className="text-sm text-muted">
        Module scaffolded and wired to the platform data model. Extend with additional CRUD widgets as needed.
      </p>
    </Shell>
  );
}

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-3xl capitalize text-white">{title}</h1>
      <div className="mt-6 glass rounded-3xl p-6">{children}</div>
    </div>
  );
}

function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-muted">
            {headers.map((h) => (
              <th key={h} className="px-2 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-white/5 text-white/90">
              {row.map((cell, j) => (
                <td key={j} className="px-2 py-2">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="mt-3 text-sm text-muted">No records.</p>}
    </div>
  );
}
