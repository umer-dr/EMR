import { getCurrentUser } from "@/lib/auth/session";
import { sql } from "@/lib/db";

export default async function PortalInvoicesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const invoices = await sql<{
    id: string;
    amount_cents: number;
    currency: string;
    status: string;
  }>(`select id, amount_cents, currency, status from invoices where client_id = $1 order by created_at desc`, [
    user.id,
  ]);
  return (
    <div>
      <h1 className="font-display text-3xl text-white">Invoices</h1>
      <p className="mt-2 text-sm text-muted">
        Payment gateway architecture is ready; provider keys are configured via environment secrets.
      </p>
      <div className="mt-6 space-y-3">
        {invoices.map((inv) => (
          <div key={inv.id} className="glass rounded-2xl p-4 text-sm">
            <span className="text-white">
              {(inv.amount_cents / 100).toFixed(2)} {inv.currency}
            </span>{" "}
            <span className="text-electric">{inv.status}</span>
          </div>
        ))}
        {invoices.length === 0 && <p className="text-sm text-muted">No invoices yet.</p>}
      </div>
    </div>
  );
}
