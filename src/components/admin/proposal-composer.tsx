"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function ProposalComposer({
  projects,
}: {
  projects: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [summary, setSummary] = useState("");
  const [scope, setScope] = useState("");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [msg, setMsg] = useState("");

  async function create(status: "DRAFT" | "PENDING_APPROVAL" | "SENT") {
    const res = await fetch("/api/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId,
        summary,
        scopeOfWork: scope,
        proposedBudget: budget,
        estimatedTimeline: timeline,
        deliverables: ["Discovery", "Implementation", "Documentation"],
        milestones: [],
        terms: "Proposal is subject to change until accepted. No clinical claims implied.",
        status,
      }),
    });
    const data = await res.json();
    setMsg(res.ok ? `Proposal ${status.toLowerCase()} (${data.id})` : data.error || "Failed");
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-3">
      <h3 className="font-display text-lg text-white">Compose proposal</h3>
      <select
        value={projectId}
        onChange={(e) => setProjectId(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
      >
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </select>
      <textarea
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="Summary"
        className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        rows={2}
      />
      <textarea
        value={scope}
        onChange={(e) => setScope(e.target.value)}
        placeholder="Scope of work"
        className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        rows={4}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <input
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder="Proposed budget"
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        />
        <input
          value={timeline}
          onChange={(e) => setTimeline(e.target.value)}
          placeholder="Estimated timeline"
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void create("DRAFT")} variant="secondary">
          Save draft
        </Button>
        <Button onClick={() => void create("PENDING_APPROVAL")} variant="secondary">
          Mark pending approval
        </Button>
        <Button onClick={() => void create("SENT")}>Send to client</Button>
      </div>
      {msg && <p className="text-sm text-electric">{msg}</p>}
    </div>
  );
}
