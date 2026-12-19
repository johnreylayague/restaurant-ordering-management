import { describe, expect, it } from "vitest";
import {
  addonGroupSchema,
  categorySchema,
  cloudinaryImageUrlSchema,
  productSchema,
  updateProductSchema,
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

  describe("cloudinaryImageUrlSchema", () => {
    it("accepts valid HTTPS res.cloudinary.com URLs", () => {
      expect(
        cloudinaryImageUrlSchema.safeParse(
          "https://res.cloudinary.com/demo/image/upload/v1/adobo.jpg",
        ).success,
      ).toBe(true);
    });

    it("rejects HTTP, non-Cloudinary, and invalid URLs", () => {
      expect(
        cloudinaryImageUrlSchema.safeParse(
          "http://res.cloudinary.com/demo/image/upload/v1/adobo.jpg",
        ).success,
      ).toBe(false);
      expect(
        cloudinaryImageUrlSchema.safeParse("https://example.com/adobo.jpg")
          .success,
      ).toBe(false);
      expect(cloudinaryImageUrlSchema.safeParse("not-a-url").success).toBe(
        false,
      );
    });
  });

  describe("productSchema uploadedImages", () => {
    const baseProduct = {
      categoryId: 1,
      name: "Chicken Adobo",
      slug: "chicken-adobo",
      basePrice: 180,
    };

    const makeImage = (index: number) => ({
      imageUrl: `https://res.cloudinary.com/demo/image/upload/v1/img-${index}.jpg`,
      publicId: `kusina/menu/img-${index}`,
      isPrimary: index === 0,
    });

    it("accepts up to 5 valid Cloudinary uploadedImages", () => {
      const result = productSchema.safeParse({
        ...baseProduct,
        uploadedImages: [0, 1, 2, 3, 4].map(makeImage),
      });
      expect(result.success).toBe(true);
    });

    it("rejects more than 5 uploadedImages", () => {
      const result = productSchema.safeParse({
        ...baseProduct,
        uploadedImages: [0, 1, 2, 3, 4, 5].map(makeImage),
      });
      expect(result.success).toBe(false);
    });

    it("rejects uploadedImages with non-Cloudinary or http:// URLs", () => {
      const nonCloudinary = productSchema.safeParse({
        ...baseProduct,
        uploadedImages: [
          {
            imageUrl: "https://example.com/adobo.jpg",
            publicId: "kusina/menu/img-1",
          },
        ],
      });
      expect(nonCloudinary.success).toBe(false);

      const httpUrl = productSchema.safeParse({
        ...baseProduct,
        uploadedImages: [
          {
            imageUrl: "http://res.cloudinary.com/demo/image/upload/v1/adobo.jpg",
            publicId: "kusina/menu/img-1",
          },
        ],
      });
      expect(httpUrl.success).toBe(false);
    });
  });

  describe("updateProductSchema", () => {
    const baseUpdate = {
      productId: 10,
      categoryId: 1,
      name: "Chicken Adobo",
      slug: "chicken-adobo",
      basePrice: 180,
    };

    it("accepts removedImageIds and primaryImageId", () => {
      const result = updateProductSchema.safeParse({
        ...baseUpdate,
        removedImageIds: [2, 3],
        primaryImageId: 5,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.removedImageIds).toEqual([2, 3]);
        expect(result.data.primaryImageId).toBe(5);
      }
    });

    it("defaults removedImageIds to [] and accepts null primaryImageId", () => {
      const result = updateProductSchema.safeParse({
        ...baseUpdate,
        primaryImageId: null,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.removedImageIds).toEqual([]);
        expect(result.data.primaryImageId).toBeNull();
      }
    });

    it("rejects non-positive removedImageIds or primaryImageId", () => {
      expect(
        updateProductSchema.safeParse({
          ...baseUpdate,
          removedImageIds: [0],
        }).success,
      ).toBe(false);

      expect(
        updateProductSchema.safeParse({
          ...baseUpdate,
          primaryImageId: -1,
        }).success,
      ).toBe(false);
    });
  });
});
