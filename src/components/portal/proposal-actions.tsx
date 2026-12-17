"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function ProposalActions({ proposalId }: { proposalId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function respond(decision: "ACCEPTED" | "REJECTED") {
    setLoading(true);
    await fetch(`/api/proposals/${proposalId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="mt-3 flex gap-2">
      <Button disabled={loading} onClick={() => void respond("ACCEPTED")}>
        Accept proposal
      </Button>
      <Button
        variant="secondary"
        disabled={loading}
        onClick={() => void respond("REJECTED")}
      >
        Decline
      </Button>
    </div>
  );
}
