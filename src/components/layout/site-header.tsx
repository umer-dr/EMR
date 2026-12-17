"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { brand } from "@/lib/content/brand";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#05070D]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="group flex flex-col">
          <span className="font-display text-lg font-semibold text-white">
            {brand.person.name}
          </span>
          <span className="text-[11px] uppercase tracking-[0.18em] text-electric/80 transition group-hover:text-electric">
            {brand.company.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {brand.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm text-muted transition hover:text-white",
                pathname === item.href && "text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button href="/start-project" variant="secondary" className="!py-2 !text-xs">
            Start a Project
          </Button>
          <Button href="/portal" className="!py-2 !text-xs">
            Client Portal
          </Button>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-white md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {brand.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-sm text-muted"
              >
                {item.label}
              </Link>
            ))}
            <Button href="/start-project">Start a Project</Button>
            <Button href="/portal" variant="secondary">
              Client Portal
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
