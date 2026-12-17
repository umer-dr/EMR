"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Login failed");
      return;
    }
    router.push(data.role === "ADMIN" || data.role === "STAFF" ? "/admin" : "/portal");
  }

  return (
    <Section eyebrow="Account" title="Sign in" description="Access the client portal or administration dashboard.">
      <form onSubmit={onSubmit} className="glass mx-auto max-w-md space-y-4 rounded-3xl p-8">
        <label className="block text-sm text-muted">
          Email
          <input name="email" type="email" required className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white" />
        </label>
        <label className="block text-sm text-muted">
          Password
          <input name="password" type="password" required className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white" />
        </label>
        {error && <p className="text-sm text-red-300">{error}</p>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-center text-sm text-muted">
          New client? <Link href="/register" className="text-electric">Create an account</Link>
        </p>
      </form>
    </Section>
  );
}
