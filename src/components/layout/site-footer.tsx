"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand } from "@/lib/content/brand";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/portal")) {
    return null;
  }

  return (
    <footer className="border-t border-white/10 bg-black/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-semibold text-white">
            {brand.person.name}
          </p>
          <p className="mt-2 text-sm text-electric">{brand.company.name}</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            {brand.person.philosophy} {brand.company.positioning}
          </p>
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
            Explore
          </p>
          <div className="flex flex-col gap-2">
            {brand.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-muted hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
            Platform
          </p>
          <div className="flex flex-col gap-2 text-sm text-muted">
            <Link href="/start-project" className="hover:text-white">
              Start a Project
            </Link>
            <Link href="/portal" className="hover:text-white">
              Client Portal
            </Link>
            <Link href="/admin" className="hover:text-white">
              Admin
            </Link>
            <Link href="/login" className="hover:text-white">
              Sign in
            </Link>
            <a
              href={brand.company.url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              astronautsolutions.com
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} {brand.person.name} · {brand.company.name}.
        Full-stack platform with AI, portal, and admin — ready to deploy.
      </div>
    </footer>
  );
}
