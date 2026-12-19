"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { LuLoader } from "react-icons/lu";
import { signUpCustomerAction } from "@/features/authentication/actions/auth-sign-up.actions";
import { ROUTES } from "@/lib/constants/routes";
import {
  signUpSchema,
  type SignUpInput,
} from "@/features/authentication/schemas/auth.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SignUpForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function handleSignUpSubmit(values: SignUpInput) {
    setServerError(null);
    const result = await signUpCustomerAction({
      name: values.name,
      email: values.email,
      password: values.password,
    });

    if (!result.ok) {
      setServerError(result.error);
      return;
    }

    toast.success("Account created! Please check your email to activate your account.");
    router.push(
      `${ROUTES.AUTH.VERIFY_EMAIL}?email=${encodeURIComponent(values.email)}`
    );
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>
          Sign up to order online, save delivery addresses, and track orders.
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={handleSubmit(handleSignUpSubmit)}
        noValidate
        className="space-y-4"
      >
        <CardContent className="space-y-4">
          {serverError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {serverError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="name">
              Full Name <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Juan Dela Cruz"
              required
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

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

          <div className="space-y-1.5">
            <Label htmlFor="password">
              Password <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              required
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password ? (
              <p className="text-xs text-destructive">
                {errors.password.message}
              </p>
            ) : null}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <LuLoader className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            Create account
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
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
