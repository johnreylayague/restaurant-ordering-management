import { z } from "zod";

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const MAX_PRODUCT_IMAGES = 5;

export const cloudinaryImageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return (
        parsed.protocol === "https:" &&
        parsed.hostname.toLowerCase() === "res.cloudinary.com"
      );
    } catch {
      return false;
    }
  }, "Image URL must be an HTTPS res.cloudinary.com URL");

export const uploadedProductImageSchema = z.object({
  imageUrl: cloudinaryImageUrlSchema,
  publicId: z.string().trim().min(1, "Public ID is required").max(255),
  isPrimary: z.boolean().optional().default(false),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(slugPattern, "Use lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(500).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  categoryId: z.coerce.number().int().positive("Category is required"),
  name: z.string().trim().min(2, "Product name is required").max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(slugPattern, "Use lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(1000).optional().nullable(),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => {
        if (val === "") return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      "Must be a valid http:// or https:// URL",
    )
    .optional()
    .or(z.literal("")),
  basePrice: z.coerce.number().min(0, "Price must be >= 0").max(999999.99),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  prepTimeMinutes: z.coerce.number().int().min(1).max(240).default(15),
  uploadedImages: z
    .array(uploadedProductImageSchema)
    .max(MAX_PRODUCT_IMAGES, `You can upload at most ${MAX_PRODUCT_IMAGES} images`)
    .optional()
    .default([]),
});

export const updateProductSchema = productSchema.extend({
  productId: z.coerce.number().int().positive("Product ID is required"),
  removedImageIds: z
    .array(z.coerce.number().int().positive())
    .optional()
    .default([]),
  primaryImageId: z.coerce.number().int().positive().optional().nullable(),
});

export const variantSchema = z.object({
  productId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(100),
  sku: z.string().trim().max(64).optional().nullable(),
  priceDelta: z.coerce.number().min(-99999).max(99999).default(0),
  isAvailable: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const addonGroupSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    minSelect: z.coerce.number().int().min(0).max(20).default(0),
    maxSelect: z.coerce.number().int().min(1).max(20).default(5),
    isRequired: z.boolean().default(false),
  })
  .refine((data) => data.maxSelect >= data.minSelect, {
    message: "maxSelect must be greater than or equal to minSelect",
    path: ["maxSelect"],
  });

export const addonSchema = z.object({
  addonGroupId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(100),
  price: z.coerce.number().min(0).max(99999).default(0),
  isAvailable: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const updateCategorySchema = categorySchema.extend({
  id: z.coerce.number().int().positive("Category ID is required"),
});

export const updateVariantSchema = variantSchema.extend({
  id: z.coerce.number().int().positive("Variant ID is required"),
});

export const updateAddonGroupSchema = z
  .object({
    id: z.coerce.number().int().positive("Add-on group ID is required"),
    name: z.string().trim().min(2).max(100),
    minSelect: z.coerce.number().int().min(0).max(20).default(0),
    maxSelect: z.coerce.number().int().min(1).max(20).default(5),
    isRequired: z.boolean().default(false),
  })
  .refine((data) => data.maxSelect >= data.minSelect, {
    message: "maxSelect must be greater than or equal to minSelect",
    path: ["maxSelect"],
  });

export const updateAddonSchema = addonSchema.extend({
  id: z.coerce.number().int().positive("Add-on ID is required"),
});

export const deleteMenuEntitySchema = z.object({
  id: z.coerce.number().int().positive("ID is required"),
});

export const toggleProductAvailabilitySchema = z.object({
  productId: z.coerce.number().int().positive("Product ID is required"),
  isAvailable: z.boolean(),
});

export const checkoutFormSchema = z
  .object({
    fulfillmentType: z.enum(["PICKUP", "DELIVERY", "DINE_IN"]),
    paymentMethod: z.enum(["CASH", "ONLINE_PLACEHOLDER"]),
    addressId: z.string(),
    deliveryAddressText: z.string().trim().max(400),
    diningSessionId: z.string(),
    notes: z.string().trim().max(500),
  })
  .superRefine((data, ctx) => {
    if (
      data.fulfillmentType === "DELIVERY" &&
      !data.addressId &&
      !data.deliveryAddressText.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Delivery address is required",
        path: ["deliveryAddressText"],
      });
    }
    if (data.fulfillmentType === "DINE_IN" && !data.diningSessionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select an open table",
        path: ["diningSessionId"],
      });
    }
  });

export type CategoryInput = z.input<typeof categorySchema>;
export type UpdateCategoryInput = z.input<typeof updateCategorySchema>;
export type ProductInput = z.input<typeof productSchema>;
export type UpdateProductInput = z.input<typeof updateProductSchema>;
export type UploadedProductImageInput = z.input<
  typeof uploadedProductImageSchema
>;
export type VariantInput = z.infer<typeof variantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
export type AddonGroupInput = z.infer<typeof addonGroupSchema>;
export type UpdateAddonGroupInput = z.infer<typeof updateAddonGroupSchema>;
export type AddonInput = z.infer<typeof addonSchema>;
export type UpdateAddonInput = z.infer<typeof updateAddonSchema>;
export type ToggleProductAvailabilityInput = z.infer<
  typeof toggleProductAvailabilitySchema
>;
export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
