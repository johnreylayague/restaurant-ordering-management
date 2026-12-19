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
