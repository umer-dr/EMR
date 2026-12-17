"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function KnowledgeUploader() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [docType, setDocType] = useState("GENERAL");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, docType }),
    });
    const data = await res.json();
    setMsg(res.ok ? "Document added to knowledge base." : data.error || "Failed");
    if (res.ok) {
      setTitle("");
      setContent("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Document title"
        className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        required
      />
      <select
        value={docType}
        onChange={(e) => setDocType(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
      >
        <option value="GENERAL">GENERAL</option>
        <option value="FAQ">FAQ</option>
        <option value="SERVICE">SERVICE</option>
        <option value="PORTFOLIO">PORTFOLIO</option>
        <option value="POLICY">POLICY</option>
      </select>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={6}
        placeholder="Approved knowledge content only — no invented credentials."
        className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        required
      />
      <Button type="submit">Upload knowledge</Button>
      {msg && <p className="text-sm text-electric">{msg}</p>}
    </form>
  );
}
