export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import { Section } from "@/components/ui/section";
import { ProjectIntakeWizard } from "@/components/forms/project-intake-wizard";
import { getCurrentUser } from "@/lib/auth/session";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Start a Project",
  description: "Intelligent project intake with AI-assisted briefing and human approval.",
};

export default async function StartProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const user = await getCurrentUser();

  return (
    <Section
      eyebrow="Project intake"
      title="Start Your Project"
      description="AI helps structure requirements. Administrators review before any proposal, price, or deadline is committed."
    >
      {!user ? (
        <div className="glass rounded-3xl p-8 text-sm text-muted">
          Please{" "}
          <Link href="/login" className="text-electric">
            sign in
          </Link>{" "}
          or{" "}
          <Link href="/register" className="text-electric">
            create a client account
          </Link>{" "}
          to submit a project. You can still explore services and chat with the AI assistant meanwhile.
        </div>
      ) : (
        <ProjectIntakeWizard defaultService={service} />
      )}
    </Section>
  );
}
