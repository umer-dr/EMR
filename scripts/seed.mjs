/**
 * Local seed via dynamic import of compiled paths is awkward; seed through API or tsx.
 * This script uses PGlite/pg through a minimal duplicate for Node.
 */
import { createHash, randomBytes } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";

function id(prefix) {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}

async function getDb() {
  if (databaseUrl) {
    const pool = new pg.Pool({ connectionString: databaseUrl, max: 3 });
    return {
      query: async (text, params = []) => (await pool.query(text, params)).rows,
      end: () => pool.end(),
    };
  }
  const db = new PGlite(".pglite");
  await db.exec(
    "create table if not exists schema_migrations (name text primary key)",
  );
  const done = new Set(
    (await db.query("select name from schema_migrations")).rows.map((r) => r.name),
  );
  const files = (await readdir("migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files.filter((f) => !done.has(f))) {
    const migration = await readFile(`migrations/${file}`, "utf8");
    await db.transaction(async (tx) => {
      await tx.exec(migration);
      await tx.query("insert into schema_migrations (name) values ($1)", [file]);
    });
  }
  return {
    query: async (text, params = []) => (await db.query(text, params)).rows,
    end: async () => db.close(),
  };
}

const services = [
  // Technology
  ["website-development", "Website Development", "Technology", "AVAILABLE", "Modern marketing and product websites with performance and SEO foundations."],
  ["web-application-development", "Web Application Development", "Technology", "AVAILABLE", "Custom web apps with secure auth, APIs, and scalable architecture."],
  ["mobile-application-development", "Mobile Application Development", "Technology", "AVAILABLE", "Cross-platform and native-ready mobile product engineering."],
  ["custom-software", "Custom Software", "Technology", "AVAILABLE", "Bespoke software systems tailored to operational workflows."],
  ["wordpress-development", "WordPress Development", "Technology", "AVAILABLE", "Themes, plugins, and headless WordPress experiences."],
  ["shopify-woocommerce", "Shopify and WooCommerce", "Technology", "AVAILABLE", "Commerce storefronts, checkout flows, and catalog integrations."],
  ["saas-development", "SaaS Development", "Technology", "AVAILABLE", "Multi-tenant SaaS products with billing-ready architecture."],
  ["api-development", "API Development", "Technology", "AVAILABLE", "REST/GraphQL APIs, integrations, and developer-friendly contracts."],
  ["cloud-solutions", "Cloud Solutions", "Technology", "AVAILABLE", "Cloud architecture, deployment pipelines, and operational tooling."],
  ["ui-ux-design", "UI/UX Design", "Technology", "AVAILABLE", "Product interfaces with clarity, accessibility, and brand cohesion."],
  // AI
  ["ai-application-development", "AI Application Development", "Artificial Intelligence", "AVAILABLE", "Production AI features with provider abstraction and guardrails."],
  ["machine-learning", "Machine Learning", "Artificial Intelligence", "AVAILABLE", "ML pipelines for prediction, ranking, and decision support research."],
  ["deep-learning", "Deep Learning", "Artificial Intelligence", "EXPERIMENTAL", "Deep learning prototypes for vision and sequential data."],
  ["generative-ai", "Generative AI", "Artificial Intelligence", "AVAILABLE", "Content, code, and workflow generation with human oversight."],
  ["llm-integration", "LLM Integration", "Artificial Intelligence", "AVAILABLE", "Secure LLM wiring, tools, and retrieval-augmented generation."],
  ["ai-chatbots", "AI Chatbots", "Artificial Intelligence", "AVAILABLE", "Context-aware assistants grounded in approved knowledge."],
  ["ai-agents", "AI Agents", "Artificial Intelligence", "EXPERIMENTAL", "Multi-step agents with approval gates for consequential actions."],
  ["workflow-automation", "Workflow Automation", "Artificial Intelligence", "AVAILABLE", "Automations that reduce repetitive operational work."],
  ["computer-vision", "Computer Vision", "Artificial Intelligence", "EXPERIMENTAL", "Vision prototypes including medical image analysis research contexts."],
  ["predictive-analytics", "Predictive Analytics", "Artificial Intelligence", "AVAILABLE", "Forecasting and risk signals from structured datasets."],
  ["data-science", "Data Science", "Artificial Intelligence", "AVAILABLE", "Analysis, modeling, and decision-oriented reporting."],
  // MedTech
  ["clinical-anatomy-applications", "Clinical Anatomy Applications", "Medicine and MedTech", "EXPERIMENTAL", "Educational anatomy software concepts and interactive learning tools."],
  ["medical-imaging-solutions", "Medical Imaging Solutions", "Medicine and MedTech", "EXPERIMENTAL", "Software tooling around imaging workflows (non-diagnostic unless validated)."],
  ["ai-assisted-medical-image-analysis", "AI-assisted Medical Image Analysis", "Medicine and MedTech", "EXPERIMENTAL", "Research-oriented analysis assistants — not validated clinical devices."],
  ["healthcare-software", "Healthcare Software", "Medicine and MedTech", "AVAILABLE", "Operational healthcare software with privacy-aware design."],
  ["emr-ehr-solutions", "EMR/EHR Solutions", "Medicine and MedTech", "AVAILABLE", "Electronic record workflows with access control and auditability."],
  ["medical-data-analytics", "Medical Data Analytics", "Medicine and MedTech", "AVAILABLE", "Analytics on de-identified or authorized healthcare datasets."],
  ["clinical-decision-support-research", "Clinical Decision Support Research", "Medicine and MedTech", "FUTURE", "Research tooling only — not clinical decision authority."],
  ["medical-education-technology", "Medical Education Technology", "Medicine and MedTech", "AVAILABLE", "Learning platforms for medical education and simulation."],
  ["healthcare-automation", "Healthcare Automation", "Medicine and MedTech", "AVAILABLE", "Administrative automation with human oversight."],
  // Other
  ["blockchain", "Blockchain", "Other Technology", "EXPERIMENTAL", "Selective blockchain experiments where decentralization is justified."],
  ["cybersecurity", "Cybersecurity", "Other Technology", "AVAILABLE", "Secure-by-default engineering, hardening, and review practices."],
  ["iot", "IoT", "Other Technology", "FUTURE", "Connected device concepts under evaluation."],
  ["business-automation", "Business Automation", "Other Technology", "AVAILABLE", "Process automation across sales, ops, and delivery."],
  ["digital-transformation", "Digital Transformation", "Other Technology", "AVAILABLE", "Strategy-to-delivery modernization programs."],
];

async function main() {
  const db = await getDb();
  try {
    const contentExists = await db.query("select id from services limit 1");
    const adminExists = await db.query(
      "select id from users where role = 'ADMIN' limit 1",
    );

    // Bootstrap accounts only from environment — never hardcode passwords in source.
    const adminEmail =
      process.env.SEED_ADMIN_EMAIL?.trim() || "admin@astronautsolutions.com";
    const adminPass = process.env.SEED_ADMIN_PASSWORD?.trim() || "";
    const clientEmail =
      process.env.SEED_CLIENT_EMAIL?.trim() || "client@example.com";
    const clientPass = process.env.SEED_CLIENT_PASSWORD?.trim() || "";

    let adminId = adminExists[0]?.id || null;
    let clientId = null;

    if (!adminExists.length) {
      if (!adminPass) {
        console.log(
          "seed: skipping user bootstrap (set SEED_ADMIN_PASSWORD to create an admin)",
        );
      } else {
        adminId = id("user");
        const adminHash = await bcrypt.hash(adminPass, 12);
        await db.query(
          `insert into users (id, email, password_hash, role, full_name, company, email_verified)
           values ($1,$2,$3,'ADMIN',$4,$5,true)`,
          [
            adminId,
            adminEmail.toLowerCase(),
            adminHash,
            "Muhammad Umar",
            "Astronaut Solutions",
          ],
        );
        await db.query(
          `insert into user_profiles (user_id) values ($1) on conflict do nothing`,
          [adminId],
        );
        console.log(`seed: admin created for ${adminEmail.toLowerCase()}`);
      }
    }

    if (clientPass) {
      const existingClient = await db.query(
        "select id from users where email = $1",
        [clientEmail.toLowerCase()],
      );
      if (!existingClient.length) {
        clientId = id("user");
        const clientHash = await bcrypt.hash(clientPass, 12);
        await db.query(
          `insert into users (id, email, password_hash, role, full_name, company, email_verified)
           values ($1,$2,$3,'CLIENT',$4,$5,true)`,
          [
            clientId,
            clientEmail.toLowerCase(),
            clientHash,
            "Demo Client",
            "Example Co",
          ],
        );
        await db.query(
          `insert into user_profiles (user_id) values ($1) on conflict do nothing`,
          [clientId],
        );
        console.log(`seed: client created for ${clientEmail.toLowerCase()}`);
      }
    }

    if (contentExists.length) {
      console.log("seed: catalog already present");
      return;
    }

    let order = 0;
    for (const [slug, title, category, status, summary] of services) {
      await db.query(
        `insert into services (id, slug, title, category, summary, description, capabilities, technologies, business_applications, faqs, status, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10::jsonb,$11,$12)`,
        [
          id("svc"),
          slug,
          title,
          category,
          summary,
          `${summary}\n\nStatus: ${status}. Capabilities and timelines are confirmed during discovery. Healthcare-related offerings minimize sensitive data collection and never treat AI output as validated clinical decisions.`,
          JSON.stringify([
            "Discovery and scoping",
            "Secure implementation",
            "Documentation and handoff",
          ]),
          JSON.stringify(["TypeScript", "React/Next.js", "PostgreSQL", "AI providers (optional)"]),
          JSON.stringify(["Product teams", "Healthcare innovators", "Agencies and founders"]),
          JSON.stringify([
            {
              q: "Is this service available now?",
              a: `Marked as ${status} on this platform.`,
            },
            {
              q: "Do you guarantee fixed price without review?",
              a: "No. Proposals require administrator approval before commitment.",
            },
          ]),
          status,
          order++,
        ],
      );
    }

    await db.query(
      `insert into portfolio_projects
       (id, slug, title, summary, problem, solution, description, technologies, features, categories, status, is_featured, case_study)
       values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,'IN_DEVELOPMENT',true,$11)`,
      [
        id("port"),
        "anatomiq",
        "AnatomIQ",
        "MedTech learning and anatomy intelligence concept currently in active development.",
        "Medical learners need interactive, structured ways to explore anatomy and related digital tooling.",
        "A software platform direction combining education technology, structured content, and carefully scoped AI assistance — not a clinical diagnostic product.",
        "AnatomIQ is listed as a potential featured MedTech project. Development status is IN_DEVELOPMENT. Do not treat it as a shipped clinical product.",
        JSON.stringify(["Next.js", "TypeScript", "AI assistance (planned)", "MedTech UX"]),
        JSON.stringify([
          "Educational content structure",
          "Interactive learning surfaces (in progress)",
          "Admin-managed content roadmap",
        ]),
        JSON.stringify(["MedTech", "AI & ML", "Web Development"]),
        "Case study will expand as milestones ship. Current status: in development.",
      ],
    );

    await db.query(
      `insert into portfolio_projects
       (id, slug, title, summary, description, technologies, features, categories, status, is_featured, demo_url)
       values ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,'LIVE',true,$9)`,
      [
        id("port"),
        "astronaut-solutions-platform",
        "Astronaut Solutions Digital Platform",
        "This interconnected portfolio, AI assistant, client portal, and admin ecosystem.",
        "A production-oriented platform representing Muhammad Umar and Astronaut Solutions: public brand site, AI-assisted intake, client project tracking, and WordPress-ready plugins.",
        JSON.stringify(["Next.js", "PostgreSQL", "PGlite (local)", "Framer Motion", "Three.js"]),
        JSON.stringify(["AI chatbot", "Client portal", "Admin CMS", "WordPress plugins"]),
        JSON.stringify(["Web Development", "AI & ML", "Automation"]),
        "https://astronautsolutions.com",
      ],
    );

    const knowledge = [
      [
        "About Muhammad Umar",
        "PROFILE",
        "Muhammad Umar is a Technology Entrepreneur, AI & ML Developer, Data Scientist, MedTech Innovator, and Software Developer. Company: Astronaut Solutions (https://astronautsolutions.com). Positioning: Technology Innovation & Evolution Company. Philosophy: Medical is my Profession. Technology is my Passion. Vision: Bridging medicine and technology through AI, innovation, software engineering, and intelligent digital solutions. Do not invent degrees, employers, awards, or clients.",
      ],
      [
        "Astronaut Solutions",
        "COMPANY",
        "Astronaut Solutions delivers technology, AI, MedTech software, automation, and digital transformation services. Website: https://astronautsolutions.com. Distinguish company achievements from personal brand achievements. Service availability is marked AVAILABLE, EXPERIMENTAL, or FUTURE.",
      ],
      [
        "AnatomIQ status",
        "PORTFOLIO",
        "AnatomIQ is a featured MedTech project direction with development status IN_DEVELOPMENT. It is not claimed as a completed clinical product.",
      ],
      [
        "Contact and project intake",
        "FAQ",
        "Visitors can use Contact, WhatsApp option on Contact, calendar booking URL if configured, or Start a Project intake. AI can draft briefs; humans approve proposals. No automatic fixed pricing.",
      ],
      [
        "Healthcare AI disclaimer",
        "POLICY",
        "Healthcare-related AI features minimize sensitive data collection. AI-generated medical outputs are not validated clinical decisions.",
      ],
    ];
    for (const [title, type, content] of knowledge) {
      await db.query(
        `insert into knowledge_documents (id, title, content, doc_type) values ($1,$2,$3,$4)`,
        [id("know"), title, content, type],
      );
    }

    const timeline = [
      ["Medicine & Technology foundation", "Building dual fluency across clinical learning and software engineering.", "CAREER", 1],
      ["Astronaut Solutions", "Founded technology innovation company focused on intelligent digital solutions.", "COMPANY", 2],
      ["AI & MedTech direction", "Expanding AI-assisted products and MedTech education/software initiatives including AnatomIQ (in development).", "VISION", 3],
    ];
    for (const [title, description, type, sort] of timeline) {
      await db.query(
        `insert into timeline_events (id, title, description, event_type, sort_order) values ($1,$2,$3,$4,$5)`,
        [id("tl"), title, description, type, sort],
      );
    }

    await db.query(
      `insert into website_settings (key, value) values
       ('ai_system_instructions', $1::jsonb),
       ('seo', $2::jsonb),
       ('appearance', $3::jsonb),
       ('integrations', $4::jsonb)`,
      [
        JSON.stringify({
          text: "Be precise, premium, and honest. Never invent credentials.",
        }),
        JSON.stringify({
          title: "Muhammad Umar | Astronaut Solutions",
          description:
            "AI, MedTech, and software innovation at the intersection of medicine and technology.",
        }),
        JSON.stringify({ theme: "dark", accent: "#38BDF8" }),
        JSON.stringify({
          whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_URL || "",
          calendar: process.env.NEXT_PUBLIC_CALENDAR_URL || "",
        }),
      ],
    );

    console.log("seed: catalog complete");
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
