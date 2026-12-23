import { z } from "zod";

const PHONE_PATTERN = /^[0-9+\-\s()]+$/;

export const updateCustomerProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must be 120 characters or less"),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number must be 20 characters or less")
    .refine(
      (value) => value === "" || (value.length >= 7 && PHONE_PATTERN.test(value)),
      "Enter a valid phone number (7 to 20 digits, spaces, +, -, or parentheses)",
    )
    .optional()
    .transform((value) => (value ? value : "")),
});

export type UpdateCustomerProfileInput = z.infer<
  typeof updateCustomerProfileSchema
>;

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(50),
  street: z.string().trim().min(5, "Street address is required").max(250),
  barangay: z.string().trim().min(1, "Barangay is required").max(120),
  city: z.string().trim().min(2, "City is required").max(120),
  province: z.string().trim().min(2, "Province is required").max(120),
  postalCode: z.string().trim().max(20).optional().nullable(),
  deliveryNotes: z.string().trim().max(300).optional().nullable(),
  isDefault: z.boolean().default(false),
});

export type CustomerAddressInput = z.input<typeof addressSchema>;
