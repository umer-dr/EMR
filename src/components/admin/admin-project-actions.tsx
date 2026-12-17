"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const statuses = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "REQUIREMENTS_CLARIFICATION",
  "PROPOSAL_SENT",
  "APPROVED",
  "IN_PROGRESS",
  "QUALITY_ASSURANCE",
  "DELIVERED",
  "COMPLETED",
  "CANCELLED",
];

export function AdminProjectActions({
  projectId,
  status,
}: {
  projectId: string;
  status: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    await fetch(`/api/admin/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: value }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="rounded-lg border border-white/10 bg-black/40 px-2 py-1 text-xs text-white"
      >
        {statuses.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={busy}
        onClick={() => void save()}
        className="rounded-lg bg-royal px-2 py-1 text-xs text-white"
      >
        Update
      </button>
    </div>
  );
}
