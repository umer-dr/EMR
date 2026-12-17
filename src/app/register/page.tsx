"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.get("fullName"),
        email: form.get("email"),
        company: form.get("company"),
        password: form.get("password"),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Registration failed");
      return;
    }
    router.push("/portal");
  }

  return (
    <Section eyebrow="Account" title="Client registration" description="Create a secure client account to submit and track projects.">
      <form onSubmit={onSubmit} className="glass mx-auto max-w-md space-y-4 rounded-3xl p-8">
        <label className="block text-sm text-muted">
          Full name
          <input name="fullName" required className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white" />
        </label>
        <label className="block text-sm text-muted">
          Email
          <input name="email" type="email" required className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white" />
        </label>
        <label className="block text-sm text-muted">
          Company
          <input name="company" className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white" />
        </label>
        <label className="block text-sm text-muted">
          Password (min 10 characters)
          <input name="password" type="password" minLength={10} required className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white" />
        </label>
        {error && <p className="text-sm text-red-300">{error}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Creating…" : "Create account"}
        </Button>
        <p className="text-center text-sm text-muted">
          Already registered? <Link href="/login" className="text-electric">Sign in</Link>
        </p>
      </form>
    </Section>
  );
}
