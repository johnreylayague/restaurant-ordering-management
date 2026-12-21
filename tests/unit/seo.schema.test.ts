import { describe, expect, it } from "vitest";
import {
  deriveRouteGroup,
  isNoIndexLockedPath,
} from "@/features/seo/constants/seo-routes.constants";
import {
  pageSeoInputSchema,
  seoPathSchema,
} from "@/features/seo/schemas/seo.schema";

describe("seoPathSchema", () => {
  it("accepts valid paths starting with / and trims whitespace", () => {
    expect(seoPathSchema.safeParse("/")).toEqual({ success: true, data: "/" });
    expect(seoPathSchema.safeParse("  /menu  ")).toEqual({
      success: true,
      data: "/menu",
    });
    expect(seoPathSchema.safeParse("/admin/seo")).toEqual({
      success: true,
      data: "/admin/seo",
    });
  });

  it("rejects empty or whitespace-only paths", () => {
    expect(seoPathSchema.safeParse("").success).toBe(false);
    expect(seoPathSchema.safeParse("   ").success).toBe(false);
  });

  it("rejects paths not starting with /", () => {
    expect(seoPathSchema.safeParse("menu").success).toBe(false);
    expect(seoPathSchema.safeParse("https://example.com/menu").success).toBe(
      false,
    );
  });

  it("rejects paths exceeding 255 characters", () => {
    const validPath = "/" + "a".repeat(254);
    const tooLongPath = "/" + "a".repeat(255);
    expect(seoPathSchema.safeParse(validPath).success).toBe(true);
    expect(seoPathSchema.safeParse(tooLongPath).success).toBe(false);
  });
});

describe("pageSeoInputSchema", () => {
  it("accepts valid full input with https and relative image URLs", () => {
    const parsed = pageSeoInputSchema.safeParse({
      path: "/menu",
      metaTitle: "Our Menu — Kusina Central",
      metaDescription: "Fresh Filipino dishes made daily.",
      ogTitle: "Kusina Central Menu",
      ogDescription: "Order online for delivery or pickup.",
      ogImageUrl: "/images/menu-og.png",
      canonicalUrl: "https://kusinacentral.ph/menu",
      noIndex: true,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        path: "/menu",
        metaTitle: "Our Menu — Kusina Central",
        metaDescription: "Fresh Filipino dishes made daily.",
        ogTitle: "Kusina Central Menu",
        ogDescription: "Order online for delivery or pickup.",
        ogImageUrl: "/images/menu-og.png",
        canonicalUrl: "https://kusinacentral.ph/menu",
        noIndex: true,
      });
    }
  });

  it("transforms empty and whitespace-only optional strings to null and defaults noIndex to false", () => {
    const parsed = pageSeoInputSchema.safeParse({
      path: "/about",
      metaTitle: "",
      metaDescription: "   ",
      ogTitle: "",
      ogDescription: "   ",
      ogImageUrl: "",
      canonicalUrl: "   ",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        path: "/about",
        metaTitle: null,
        metaDescription: null,
        ogTitle: null,
        ogDescription: null,
        ogImageUrl: null,
        canonicalUrl: null,
        noIndex: false,
      });
    }
  });

  it("enforces max length limits on text and URL fields", () => {
    expect(
      pageSeoInputSchema.safeParse({
        path: "/menu",
        metaTitle: "a".repeat(160),
        metaDescription: "b".repeat(320),
        ogTitle: "c".repeat(160),
        ogDescription: "d".repeat(320),
      }).success,
    ).toBe(true);

    expect(
      pageSeoInputSchema.safeParse({
        path: "/menu",
        metaTitle: "a".repeat(161),
      }).success,
    ).toBe(false);

    expect(
      pageSeoInputSchema.safeParse({
        path: "/menu",
        metaDescription: "b".repeat(321),
      }).success,
    ).toBe(false);

    expect(
      pageSeoInputSchema.safeParse({
        path: "/menu",
        ogTitle: "c".repeat(161),
      }).success,
    ).toBe(false);

    expect(
      pageSeoInputSchema.safeParse({
        path: "/menu",
        ogDescription: "d".repeat(321),
      }).success,
    ).toBe(false);

    expect(
      pageSeoInputSchema.safeParse({
        path: "/menu",
        ogImageUrl: "https://example.com/" + "x".repeat(481),
      }).success,
    ).toBe(false);

    expect(
      pageSeoInputSchema.safeParse({
        path: "/menu",
        canonicalUrl: "https://example.com/" + "x".repeat(481),
      }).success,
    ).toBe(false);
  });

  it("accepts safe http(s) URLs and relative paths for ogImageUrl and canonicalUrl", () => {
    const validUrls = [
      "https://kusinacentral.ph/images/og.jpg",
      "http://localhost:3000/images/og.jpg",
      "/images/og.jpg",
      "/menu",
    ];

    for (const url of validUrls) {
      expect(
        pageSeoInputSchema.safeParse({
          path: "/menu",
          ogImageUrl: url,
          canonicalUrl: url,
        }).success,
      ).toBe(true);
    }
  });

  it("rejects unsafe URLs such as javascript:, protocol-relative //, data:, and invalid strings", () => {
    const unsafeUrls = [
      "javascript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "//evil.com/image.png",
      "data:text/html,<script>alert(1)</script>",
      "ftp://example.com/file.png",
      "not-a-valid-url",
    ];

    for (const url of unsafeUrls) {
      expect(
        pageSeoInputSchema.safeParse({
          path: "/menu",
          ogImageUrl: url,
        }).success,
      ).toBe(false);

      expect(
        pageSeoInputSchema.safeParse({
          path: "/menu",
          canonicalUrl: url,
        }).success,
      ).toBe(false);
    }
  });
});

describe("isNoIndexLockedPath", () => {
  it("returns false for public and CMS routes", () => {
    expect(isNoIndexLockedPath("/")).toBe(false);
    expect(isNoIndexLockedPath("/menu")).toBe(false);
    expect(isNoIndexLockedPath("/about")).toBe(false);
    expect(isNoIndexLockedPath("/contact/hours")).toBe(false);
  });

  it("returns true for private, auth, staff, admin, and system routes", () => {
    const lockedPaths = [
      "/admin",
      "/admin/seo",
      "/admin/custom-subpage",
      "/staff/pos",
      "/customer/orders",
      "/customer/orders/[id]",
      "/sign-in",
      "/sign-up",
      "/forbidden",
      "/choose-portal",
      "/no-pages",
    ];

    for (const path of lockedPaths) {
      expect(isNoIndexLockedPath(path)).toBe(true);
    }
  });
});

describe("deriveRouteGroup", () => {
  it("classifies routes by CMS flag, auth paths, and portal prefixes", () => {
    expect(deriveRouteGroup("/about", true)).toBe("cms");
    expect(deriveRouteGroup("/admin/about", true)).toBe("cms");
    expect(deriveRouteGroup("/sign-in", false)).toBe("auth");
    expect(deriveRouteGroup("/admin/sign-in", false)).toBe("auth");
    expect(deriveRouteGroup("/staff/sign-in", false)).toBe("auth");
    expect(deriveRouteGroup("/admin", false)).toBe("admin");
    expect(deriveRouteGroup("/admin/seo", false)).toBe("admin");
    expect(deriveRouteGroup("/staff", false)).toBe("staff");
    expect(deriveRouteGroup("/staff/pos", false)).toBe("staff");
    expect(deriveRouteGroup("/customer", false)).toBe("customer");
    expect(deriveRouteGroup("/customer/orders", false)).toBe("customer");
    expect(deriveRouteGroup("/", false)).toBe("public");
    expect(deriveRouteGroup("/menu", false)).toBe("public");
  });
});
