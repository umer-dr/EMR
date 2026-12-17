export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
}) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "Astronaut Solutions <onboarding@resend.dev>";
  if (!key) {
    console.info("[email:dev]", input.subject, "→", input.to);
    return { queued: false, mode: "log" as const };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      text: input.text,
    }),
  });
  if (!res.ok) {
    console.error("email failed", await res.text());
    return { queued: false, mode: "error" as const };
  }
  return { queued: true, mode: "resend" as const };
}
