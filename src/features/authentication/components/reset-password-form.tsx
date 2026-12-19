"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuKeyRound,
  LuLoader,
} from "react-icons/lu";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/lib/constants/routes";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/features/authentication/schemas/auth.schema";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ResetPasswordFormProps {
  token?: string;
  error?: string;
}

export function ResetPasswordForm({ token, error }: ResetPasswordFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [succeeded, setSucceeded] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: token ?? "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (error || !token) {
    return (
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <LuCircleAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Invalid or expired link
          </CardTitle>
          <CardDescription>
            This password reset link is missing, invalid, or has expired.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Request a new password reset link to continue.
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Link
            href={ROUTES.AUTH.FORGOT_PASSWORD}
            className={buttonVariants({ className: "w-full" })}
          >
            Request new reset link
          </Link>
          <Link
            href={ROUTES.AUTH.SIGN_IN}
            className={buttonVariants({ variant: "outline", className: "w-full" })}
          >
            Back to Sign in
          </Link>
        </CardFooter>
      </Card>
    );
  }

  if (succeeded) {
    return (
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuCircleCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl font-bold">Password updated</CardTitle>
          <CardDescription>
            Your password has been reset. You can now sign in with your new
            password.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Link
            href={ROUTES.AUTH.SIGN_IN}
            className={buttonVariants({ className: "w-full" })}
          >
            Continue to Sign in
          </Link>
        </CardFooter>
      </Card>
    );
  }

  async function handleResetSubmit(values: ResetPasswordInput) {
    setServerError(null);
    const result = await authClient.resetPassword({
      newPassword: values.newPassword,
      token: values.token,
    });

    if (result.error) {
      const msg =
        result.error.message ??
        "This reset link is invalid or has expired. Please request a new one.";
      setServerError(msg);
      toast.error(msg);
      return;
    }

    toast.success("Password updated successfully.");
    setSucceeded(true);
  }

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <LuKeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <CardTitle className="text-2xl font-bold">Reset password</CardTitle>
        <CardDescription>
          Enter a new password for your Kusina Central account.
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={handleSubmit(handleResetSubmit)}
        noValidate
        className="space-y-4"
      >
        <CardContent className="space-y-4">
          {serverError ? (
            <div
              role="alert"
              className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <p>{serverError}</p>
              <Link
                href={ROUTES.AUTH.FORGOT_PASSWORD}
                className="inline-block font-medium underline underline-offset-4"
              >
                Request a new reset link
              </Link>
            </div>
          ) : null}

          <input type="hidden" {...register("token")} />

          <div className="space-y-1.5">
            <Label htmlFor="newPassword">
              New Password{" "}
              <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              required
              aria-invalid={!!errors.newPassword}
              {...register("newPassword")}
            />
            {errors.newPassword ? (
              <p className="text-xs text-destructive">
                {errors.newPassword.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">
              Confirm Password{" "}
              <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              required
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword ? (
              <p className="text-xs text-destructive">
                {errors.confirmPassword.message}
              </p>
            ) : null}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <LuLoader className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            Reset password
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Back to{" "}
            <Link
              href={ROUTES.AUTH.SIGN_IN}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
