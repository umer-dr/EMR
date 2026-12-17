"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { brand } from "@/lib/content/brand";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/layout/theme-provider";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const hideChrome =
    pathname.startsWith("/admin") || pathname.startsWith("/portal");

  if (hideChrome) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#05070D]/75 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="group flex flex-col">
          <span className="font-display text-lg font-semibold text-white">
            {brand.person.name}
          </span>
          <span className="text-[11px] uppercase tracking-[0.18em] text-electric/80 transition group-hover:text-electric">
            {brand.company.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {brand.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative text-sm text-muted transition hover:text-white",
                pathname === item.href && "text-white",
              )}
            >
              {item.label}
              {pathname === item.href && (
                <span className="absolute -bottom-1 left-0 h-px w-full bg-gradient-to-r from-electric to-violet" />
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggle}
            className="rounded-xl border border-white/10 p-2 text-muted transition hover:border-electric/40 hover:text-white"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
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
            <button
              type="button"
              onClick={toggle}
              className="text-left text-sm text-electric"
            >
              Switch to {theme === "dark" ? "light" : "dark"} theme
            </button>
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
