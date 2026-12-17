import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { createId } from "@/lib/ids";
import { sql } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/auth/api";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { sendEmail } from "@/lib/email/send";

const schema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  company: z.string().max(120).optional(),
  country: z.string().max(80).optional(),
  serviceCategory: z.string().max(80).optional(),
  budget: z.string().max(80).optional(),
  deadline: z.string().max(80).optional(),
  description: z.string().min(10).max(8000),
  website: z.string().optional(),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const rl = await checkRateLimit(`contact:${ip}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return jsonError("Too many submissions", 429);

  const form = await req.formData();
  const raw = Object.fromEntries(
    [...form.entries()]
      .filter(([, v]) => typeof v === "string")
      .map(([k, v]) => [k, String(v)]),
  );
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return jsonError("Invalid form data");
  if (parsed.data.website) return jsonOk({ ok: true }); // honeypot

  let attachmentPath: string | null = null;
  const file = form.get("attachment");
  if (file && typeof file !== "string" && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) return jsonError("Attachment too large (max 5MB)");
    const allowed = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (file.type && !allowed.includes(file.type)) {
      return jsonError("Unsupported attachment type");
    }
    const dir = path.join(process.cwd(), "public", "uploads", "contact");
    await mkdir(dir, { recursive: true });
    const safeName = `${createId("file")}-${file.name.replace(/[^\w.\-]+/g, "_")}`;
    const buf = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, safeName), buf);
    attachmentPath = `/uploads/contact/${safeName}`;
  }

  const id = createId("contact");
  await sql(
    `insert into contact_submissions
     (id, full_name, email, phone, company, country, service_category, budget, deadline, description, attachment_path, ip_address)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      id,
      parsed.data.fullName,
      parsed.data.email,
      parsed.data.phone || null,
      parsed.data.company || null,
      parsed.data.country || null,
      parsed.data.serviceCategory || null,
      parsed.data.budget || null,
      parsed.data.deadline || null,
      parsed.data.description,
      attachmentPath,
      ip,
    ],
  );

  await sendEmail({
    to: process.env.CONTACT_TO_EMAIL || "admin@astronautsolutions.com",
    subject: `New contact: ${parsed.data.fullName}`,
    text: `${parsed.data.description}\n\nFrom: ${parsed.data.email}`,
  });

  return jsonOk({ id, ok: true });
}
