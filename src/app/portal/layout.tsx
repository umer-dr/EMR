import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

const links = [
  { href: "/portal", label: "Overview" },
  { href: "/portal/projects", label: "Projects" },
  { href: "/portal/messages", label: "Messages" },
  { href: "/portal/files", label: "Files" },
  { href: "/portal/invoices", label: "Invoices" },
  { href: "/portal/support", label: "Support" },
];

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[220px_1fr]">
      <aside className="glass h-fit rounded-3xl p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-electric">Client portal</p>
        <p className="mt-2 font-display text-lg text-white">{user.full_name}</p>
        <nav className="mt-6 flex flex-col gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-muted hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
        <form
          action={async () => {
            "use server";
            const { destroySession } = await import("@/lib/auth/session");
            await destroySession();
            const { redirect } = await import("next/navigation");
            redirect("/login");
          }}
          className="mt-8"
        >
          <button type="submit" className="text-xs text-muted hover:text-white">
            Sign out
          </button>
        </form>
      </aside>
      <div>{children}</div>
    </div>
  );
}
