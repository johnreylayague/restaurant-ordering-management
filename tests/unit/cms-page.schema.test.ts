import { describe, expect, it } from "vitest";
import {
  cmsPageInputSchema,
  normalizeSlug,
} from "@/features/cms/schemas/cms-page.schema";

describe("cmsPageInputSchema", () => {
  it("normalizes slugs cleanly", () => {
    expect(normalizeSlug("  About Our Kitchen!  ")).toBe("about-our-kitchen");
    expect(normalizeSlug("FAQ---2026")).toBe("faq-2026");
  });

  it("accepts valid CMS page input and converts empty optional strings to null", () => {
    const parsed = cmsPageInputSchema.safeParse({
      title: "About Us",
      slug: "about-us",
      heading: "About Our Kitchen",
      subtitle: "   ",
      body: "Line 1\n\nLine 2",
      metaTitle: "",
      metaDescription: "",
      isActive: true,
      sortOrder: 5,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.subtitle).toBeNull();
      expect(parsed.data.metaTitle).toBeNull();
      expect(parsed.data.metaDescription).toBeNull();
      expect(parsed.data.isActive).toBe(true);
      expect(parsed.data.sortOrder).toBe(5);
    }
  });

  it("rejects reserved slugs", () => {
    const parsed = cmsPageInputSchema.safeParse({
      title: "Menu",
      slug: "menu",
      heading: "Menu",
      body: "Body text",
      isActive: false,
      sortOrder: 0,
    });

    expect(parsed.success).toBe(false);
  });

  it("accepts nested path slugs with slashes and underscores", () => {
    expect(normalizeSlug(" /Research/For_Researchers/Napolyon/Leo/ ")).toBe(
      "research/for_researchers/napolyon/leo",
    );

    const parsed = cmsPageInputSchema.safeParse({
      title: "Leo",
      slug: "research/for_researchers/napolyon/leo",
      heading: "Leo Research",
      body: "Body text",
      isActive: true,
      sortOrder: 0,
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects invalid slug characters", () => {
    const parsed = cmsPageInputSchema.safeParse({
      title: "Bad Slug",
      slug: "bad..slug//test",
      heading: "Heading",
      body: "Body text",
      isActive: false,
      sortOrder: 0,
    });

    expect(parsed.success).toBe(false);
  });
});
