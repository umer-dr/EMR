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
    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[240px_1fr]">
      <aside className="glass h-fit rounded-3xl p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-electric">Admin</p>
        <p className="mt-2 font-display text-lg text-white">{user.full_name}</p>
        <nav className="mt-6 flex max-h-[70vh] flex-col gap-2 overflow-auto">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-muted hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
