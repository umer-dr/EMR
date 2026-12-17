"use client";

const items = [
  "Next.js",
  "TypeScript",
  "PostgreSQL",
  "OpenAI",
  "Gemini",
  "React Three Fiber",
  "Framer Motion",
  "WordPress",
  "MedTech",
  "RAG",
  "Prisma-ready SQL",
  "Secure Auth",
];

export function TechMarquee() {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-white/10 py-5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#05070D] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#05070D] to-transparent" />
      <div className="animate-marquee flex w-max gap-8 whitespace-nowrap px-4 text-sm uppercase tracking-[0.22em] text-white/40">
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="inline-flex items-center gap-8">
            {item}
            <span className="h-1 w-1 rounded-full bg-electric/70" />
          </span>
        ))}
      </div>
    </div>
  );
}
