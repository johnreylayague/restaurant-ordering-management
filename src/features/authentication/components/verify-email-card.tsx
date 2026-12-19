"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LuCircleAlert,
  LuCircleCheck,
  LuLoader,
  LuMail,
} from "react-icons/lu";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/lib/constants/routes";
import {
  resendVerificationSchema,
  type ResendVerificationInput,
} from "@/features/authentication/schemas/auth.schema";
import { Button } from "@/components/ui/button";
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

interface VerifyEmailCardProps {
  initialEmail?: string;
  error?: string;
}

export function VerifyEmailCard({
  initialEmail = "",
  error,
}: VerifyEmailCardProps) {
  const [resent, setResent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResendVerificationInput>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues: { email: initialEmail },
  });

  async function handleResendSubmit(values: ResendVerificationInput) {
    setResent(false);
    try {
      await authClient.sendVerificationEmail({
        email: values.email,
        callbackURL: "/",
      });
    } catch {
      setResent(true);
      toast.success("Activation email sent if an unverified account exists.");
      return;
    }
    setResent(true);
    toast.success("Activation email sent if an unverified account exists.");
  }

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-2">
        <div
          className={
            error
              ? "flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive"
              : "flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"
          }
        >
          {error ? (
            <LuCircleAlert className="h-5 w-5" aria-hidden="true" />
          ) : (
            <LuMail className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <CardTitle className="text-2xl font-bold">
          {error
            ? "Activation link expired"
            : "Check your email to activate your account"}
        </CardTitle>
        <CardDescription>
          {error
            ? "Your email activation link is invalid or has expired. Enter your email below to receive a new link."
            : initialEmail
              ? `We sent an activation link to ${initialEmail}. Open the link in your inbox to activate your account.`
              : "We sent an activation link to your email address. Open the link in your inbox to activate your account."}
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={handleSubmit(handleResendSubmit)}
        noValidate
        className="space-y-4"
      >
        <CardContent className="space-y-4">
          {resent ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground"
            >
              <LuCircleCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                If an unverified account exists for that email, we sent a new
                activation link.
              </span>
            </div>
          ) : null}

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
            Resend activation email
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Already activated?{" "}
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
