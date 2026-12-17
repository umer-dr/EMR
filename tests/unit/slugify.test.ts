import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/utils";

describe("slugify", () => {
  it("creates url-safe slugs", () => {
    expect(slugify("AnatomIQ MedTech")).toBe("anatomiq-medtech");
    expect(slugify("  AI & ML  ")).toBe("ai-ml");
  });
});
