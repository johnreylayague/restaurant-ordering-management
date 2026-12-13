import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(191),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120),
  email: z.string().trim().email("Enter a valid email address").max(191),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
