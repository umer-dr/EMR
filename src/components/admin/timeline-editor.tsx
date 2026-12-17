"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function TimelineEditor({
  events,
}: {
  events: Array<{
    id: string;
    title: string;
    description: string;
    event_type: string;
    sort_order: number;
  }>;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventType, setEventType] = useState("CAREER");

  async function add() {
    await fetch("/api/admin/timeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, eventType }),
    });
    setTitle("");
    setDescription("");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="font-display text-lg text-white">Add timeline event</h3>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (verified milestones only)"
          className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
          rows={3}
        />
        <select
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
        >
          <option value="CAREER">CAREER</option>
          <option value="COMPANY">COMPANY</option>
          <option value="VISION">VISION</option>
          <option value="EDUCATION">EDUCATION</option>
        </select>
        <Button onClick={() => void add()}>Add event</Button>
      </div>
      <ul className="space-y-3">
        {events.map((e) => (
          <li key={e.id} className="rounded-xl border border-white/10 p-3 text-sm">
            <p className="text-electric">{e.event_type}</p>
            <p className="text-white">{e.title}</p>
            <p className="text-muted">{e.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
