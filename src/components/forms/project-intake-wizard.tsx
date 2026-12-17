"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const steps = [
  "What do you want to build?",
  "Service & problem",
  "Features & constraints",
  "Budget, deadline & files",
  "Review & submit",
];

export function ProjectIntakeWizard({ defaultService }: { defaultService?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    id: string;
    analysis: {
      complexity: string;
      followUpQuestions: string[];
      missingInformation: string[];
      risks: string[];
    };
  } | null>(null);
  const [form, setForm] = useState({
    title: "",
    serviceCategory: defaultService || "",
    problem: "",
    features: "",
    budget: "",
    deadline: "",
    references: "",
    preferredContact: "email",
    description: "",
  });

  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/projects/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        serviceCategory: form.serviceCategory,
        problem: form.problem,
        features: form.features
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        budget: form.budget,
        deadline: form.deadline,
        references: form.references
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        preferredContact: form.preferredContact,
        description: form.description,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Submission failed");
      return;
    }
    setResult(data);
  }

  if (result) {
    return (
      <div className="glass space-y-4 rounded-3xl p-8">
        <h3 className="font-display text-2xl text-white">Brief drafted — under review</h3>
        <p className="text-sm text-muted">
          Complexity estimate: {result.analysis.complexity}. No fixed price or deadline was committed.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Follow-ups", result.analysis.followUpQuestions],
            ["Missing info", result.analysis.missingInformation],
            ["Risks", result.analysis.risks],
          ].map(([title, items]) => (
            <div key={title as string} className="rounded-2xl border border-white/10 p-4">
              <p className="text-sm font-medium text-white">{title as string}</p>
              <ul className="mt-2 space-y-1 text-xs text-muted">
                {(items as string[]).map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Button onClick={() => router.push(`/portal/projects/${result.id}`)}>
          Open in client portal
        </Button>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl p-6 md:p-8">
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-gradient-to-r from-royal to-electric" style={{ width: `${progress}%` }} />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-electric">
        Step {step + 1} / {steps.length}
      </p>
      <h3 className="mt-2 font-display text-2xl text-white">{steps[step]}</h3>

      <div className="mt-6 space-y-4">
        {step === 0 && (
          <>
            <label className="block text-sm text-muted">
              Project title
              <input
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-muted">
              Short description
              <textarea
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
              />
            </label>
          </>
        )}
        {step === 1 && (
          <>
            <label className="block text-sm text-muted">
              Service needed
              <input
                value={form.serviceCategory}
                onChange={(e) => update("serviceCategory", e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
                placeholder="e.g. AI Chatbots, EMR/EHR Solutions"
              />
            </label>
            <label className="block text-sm text-muted">
              Problem to solve
              <textarea
                value={form.problem}
                onChange={(e) => update("problem", e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
              />
            </label>
          </>
        )}
        {step === 2 && (
          <label className="block text-sm text-muted">
            Required features (one per line)
            <textarea
              value={form.features}
              onChange={(e) => update("features", e.target.value)}
              rows={6}
              className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
            />
          </label>
        )}
        {step === 3 && (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-muted">
                Estimated budget
                <input
                  value={form.budget}
                  onChange={(e) => update("budget", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
                />
              </label>
              <label className="block text-sm text-muted">
                Deadline
                <input
                  value={form.deadline}
                  onChange={(e) => update("deadline", e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
                />
              </label>
            </div>
            <label className="block text-sm text-muted">
              Reference websites (one URL per line)
              <textarea
                value={form.references}
                onChange={(e) => update("references", e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-muted">
              Preferred communication
              <select
                value={form.preferredContact}
                onChange={(e) => update("preferredContact", e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
              >
                <option value="email">Email</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="call">Call</option>
              </select>
            </label>
          </>
        )}
        {step === 4 && (
          <div className="space-y-2 text-sm text-muted">
            <p>
              <strong className="text-white">Title:</strong> {form.title}
            </p>
            <p>
              <strong className="text-white">Service:</strong> {form.serviceCategory || "—"}
            </p>
            <p>
              <strong className="text-white">Budget / deadline:</strong> {form.budget || "—"} /{" "}
              {form.deadline || "—"}
            </p>
            <p className="text-xs">
              Submitting runs AI requirement analysis and creates a project in Under Review. Admin approval is required before proposals are sent.
            </p>
          </div>
        )}
      </div>

      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

      <div className="mt-8 flex flex-wrap gap-3">
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
        )}
        {step < steps.length - 1 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={step === 0 && form.title.trim().length < 3}
          >
            Continue
          </Button>
        ) : (
          <Button onClick={() => void submit()} disabled={loading}>
            {loading ? "Analyzing…" : "Submit for AI analysis"}
          </Button>
        )}
      </div>
    </div>
  );
}
