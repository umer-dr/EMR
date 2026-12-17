import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PortalSupportPage() {
  return (
    <div className="glass rounded-3xl p-8">
      <h1 className="font-display text-3xl text-white">Support</h1>
      <p className="mt-3 text-sm text-muted">
        For complex queries, escalate to human support via Contact. The AI assistant can answer FAQs and route you to the right service.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button href="/contact">Contact human support</Button>
        <Link href="/start-project" className="text-sm text-electric">
          Open project intake →
        </Link>
      </div>
    </div>
  );
}
