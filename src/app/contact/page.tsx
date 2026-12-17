import type { Metadata } from "next";
import { Section } from "@/components/ui/section";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a conversation with Muhammad Umar / Astronaut Solutions.",
};

export default function ContactPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_URL || "";
  const calendar = process.env.NEXT_PUBLIC_CALENDAR_URL || "";

  return (
    <Section
      eyebrow="Contact"
      title="Let's build something intelligent"
      description="Submissions are validated, rate-limited, stored securely, and can trigger email notifications when an email provider is configured."
    >
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <ContactForm />
        <aside className="space-y-4">
          <div className="glass rounded-2xl p-6">
            <h3 className="font-display text-lg text-white">WhatsApp</h3>
            <p className="mt-2 text-sm text-muted">
              Optional direct WhatsApp contact when configured.
            </p>
            {whatsapp ? (
              <a href={whatsapp} className="mt-4 inline-block text-sm text-electric" target="_blank" rel="noreferrer">
                Open WhatsApp →
              </a>
            ) : (
              <p className="mt-4 text-xs text-muted">
                Set NEXT_PUBLIC_WHATSAPP_URL to enable this link.
              </p>
            )}
          </div>
          <div className="glass rounded-2xl p-6">
            <h3 className="font-display text-lg text-white">Calendar booking</h3>
            <p className="mt-2 text-sm text-muted">
              Book a discovery call when a calendar integration URL is configured.
            </p>
            {calendar ? (
              <a href={calendar} className="mt-4 inline-block text-sm text-electric" target="_blank" rel="noreferrer">
                Book a call →
              </a>
            ) : (
              <p className="mt-4 text-xs text-muted">
                Set NEXT_PUBLIC_CALENDAR_URL (Cal.com / Calendly / etc.).
              </p>
            )}
          </div>
        </aside>
      </div>
    </Section>
  );
}
