import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/tasks", label: "Tasks" },
  { href: "/admin/proposals", label: "Proposals" },
  { href: "/admin/portfolio", label: "Portfolio" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/contacts", label: "Contacts" },
  { href: "/admin/chatbot", label: "AI Chatbot" },
  { href: "/admin/knowledge", label: "Knowledge" },
  { href: "/admin/content", label: "Content / Timeline" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/seo", label: "SEO" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/analytics", label: "Analytics" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" && user.role !== "STAFF") redirect("/portal");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#080D1C] via-[#05070D] to-[#03050a]">
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-electric">
              Administration
            </p>
            <p className="font-display text-lg text-white">{user.full_name}</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-muted hover:text-white">
              Public site
            </Link>
            <Link href="/portal" className="text-muted hover:text-white">
              Portal view
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[240px_1fr]">
        <aside className="glass h-fit rounded-3xl p-5">
          <nav className="flex max-h-[70vh] flex-col gap-1 overflow-auto">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-xl px-3 py-2 text-sm text-muted transition hover:bg-white/5 hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}
