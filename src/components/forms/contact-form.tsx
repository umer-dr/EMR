"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const fields = [
  ["fullName", "Full name", "text", true],
  ["email", "Email", "email", true],
  ["phone", "Phone / WhatsApp", "tel", false],
  ["company", "Company", "text", false],
  ["country", "Country", "text", false],
] as const;

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      const res = await fetch("/api/contact", { method: "POST", body: data });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      setStatus("ok");
      setMessage("Thanks — your inquiry was stored. We'll follow up soon.");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <form onSubmit={onSubmit} className="glass space-y-4 rounded-3xl p-6 md:p-8">
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map(([name, label, type, required]) => (
          <label key={name} className="block text-sm text-muted">
            {label}
            <input
              name={name}
              type={type}
              required={required}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none focus:border-electric/50"
            />
          </label>
        ))}
      </div>
      <label className="block text-sm text-muted">
        Service category
        <select
          name="serviceCategory"
          className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none"
        >
          <option value="">Select…</option>
          <option>Technology</option>
          <option>Artificial Intelligence</option>
          <option>Medicine and MedTech</option>
          <option>Other Technology</option>
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm text-muted">
          Project budget
          <input
            name="budget"
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none"
          />
        </label>
        <label className="block text-sm text-muted">
          Expected deadline
          <input
            name="deadline"
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none"
          />
        </label>
      </div>
      <label className="block text-sm text-muted">
        Project description
        <textarea
          name="description"
          required
          rows={5}
          className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white outline-none"
        />
      </label>
      <label className="block text-sm text-muted">
        File attachment
        <input
          name="attachment"
          type="file"
          className="mt-1 w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-royal file:px-3 file:py-2 file:text-white"
        />
      </label>
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      <Button type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : "Send inquiry"}
      </Button>
      {message && (
        <p className={`text-sm ${status === "ok" ? "text-electric" : "text-red-300"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
