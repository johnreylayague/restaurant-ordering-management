"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LuCircleCheck, LuKeyRound, LuLoader } from "react-icons/lu";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/lib/constants/routes";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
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

export function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function handleForgotPasswordSubmit(values: ForgotPasswordInput) {
    try {
      await authClient.requestPasswordReset({
        email: values.email,
        redirectTo: ROUTES.AUTH.RESET_PASSWORD,
      });
    } catch {
      setSubmitted(true);
      return;
    }
    setSubmitted(true);
  }

  function handleTryAnotherEmail() {
    reset();
    setSubmitted(false);
  }

  if (submitted) {
    return (
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuCircleCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl font-bold">Check your email</CardTitle>
          <CardDescription>
            If an account exists for that email, we sent a password reset link.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Open the link in your inbox to choose a new password. If you do not
          see it within a few minutes, check your spam folder.
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Link
            href={ROUTES.AUTH.SIGN_IN}
            className={buttonVariants({ className: "w-full" })}
          >
            Back to Sign in
          </Link>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleTryAnotherEmail}
          >
            Try another email
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <LuKeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <CardTitle className="text-2xl font-bold">Forgot password</CardTitle>
        <CardDescription>
          Enter your email address and we will send you a link to reset your
          password.
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={handleSubmit(handleForgotPasswordSubmit)}
        noValidate
        className="space-y-4"
      >
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">
              Email <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email ? (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            ) : null}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <LuLoader className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            Send reset link
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Remember your password?{" "}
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
