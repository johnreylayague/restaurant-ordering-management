import { describe, expect, it } from "vitest";
import {
  addonGroupSchema,
  categorySchema,
  productSchema,
} from "@/features/menu/schemas/menu.schema";

describe("Menu & Catalog Zod schemas", () => {
  it("validates category slugs and names", () => {
    expect(
      categorySchema.safeParse({
        name: "Silog Meals",
        slug: "silog-meals",
        sortOrder: 1,
        isActive: true,
      }).success,
    ).toBe(true);

    expect(
      categorySchema.safeParse({
        name: "Bad Slug",
        slug: "Has Spaces!",
      }).success,
    ).toBe(false);
  });

  it("rejects negative product prices", () => {
    const result = productSchema.safeParse({
      categoryId: "cat_1",
      name: "Chicken Adobo",
      slug: "chicken-adobo",
      basePrice: -50,
    });
    expect(result.success).toBe(false);
  });

  it("enforces maxSelect >= minSelect on add-on groups", () => {
    const invalid = addonGroupSchema.safeParse({
      name: "Sauces",
      minSelect: 3,
      maxSelect: 1,
      isRequired: true,
    });
    expect(invalid.success).toBe(false);
  });
});
