import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const normalized = status.replaceAll("_", " ");
  const tone =
    status.includes("LIVE") || status === "AVAILABLE" || status === "COMPLETED"
      ? "border-emerald-400/30 text-emerald-300 bg-emerald-400/10"
      : status.includes("EXPERIMENTAL") || status.includes("DEVELOPMENT") || status.includes("PROGRESS")
        ? "border-electric/30 text-electric bg-electric/10"
        : status.includes("FUTURE") || status.includes("DRAFT")
          ? "border-violet/30 text-violet-200 bg-violet/10"
          : "border-white/15 text-muted bg-white/5";

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]",
        tone,
        className,
      )}
    >
      {normalized}
    </span>
  );
}
