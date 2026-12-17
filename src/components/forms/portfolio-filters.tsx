import Link from "next/link";
import { cn } from "@/lib/utils";

export function PortfolioFilters({
  categories,
  active,
}: {
  categories: string[];
  active?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href="/portfolio"
        className={cn(
          "rounded-full border px-3 py-1 text-xs",
          !active ? "border-electric text-electric" : "border-white/15 text-muted",
        )}
      >
        All
      </Link>
      {categories.map((c) => (
        <Link
          key={c}
          href={`/portfolio?category=${encodeURIComponent(c)}`}
          className={cn(
            "rounded-full border px-3 py-1 text-xs",
            active === c ? "border-electric text-electric" : "border-white/15 text-muted",
          )}
        >
          {c}
        </Link>
      ))}
    </div>
  );
}
