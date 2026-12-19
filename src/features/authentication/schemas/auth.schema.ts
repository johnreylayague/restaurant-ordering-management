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

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(191),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "Reset token is missing or invalid"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128),
    confirmPassword: z
      .string()
      .min(8, "Please confirm your new password")
      .max(128),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const resendVerificationSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(191),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
