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
    <div className="min-h-screen bg-gradient-to-b from-[#080D1C] to-[#05070D]">
      <div className="border-b border-white/10 bg-black/30 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-electric">
              Client Portal
            </p>
            <p className="font-display text-lg text-white">{user.full_name}</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="text-muted hover:text-white">
              Site
            </Link>
            <Link href="/start-project" className="text-electric hover:text-white">
              New project
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-[220px_1fr]">
        <aside className="glass h-fit rounded-3xl p-5">
          <nav className="flex flex-col gap-2">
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
          <form
            action={async () => {
              "use server";
              const { destroySession } = await import("@/lib/auth/session");
              await destroySession();
              const { redirect: go } = await import("next/navigation");
              go("/login");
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
    </div>
  );
}
