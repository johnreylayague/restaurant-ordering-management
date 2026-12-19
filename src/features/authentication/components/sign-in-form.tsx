"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LuLoader } from "react-icons/lu";
import { toast } from "sonner";
import { signIn, signOut } from "@/lib/auth-client";
import { ROUTES } from "@/lib/constants/routes";
import {
  signInSchema,
  type SignInInput,
} from "@/features/authentication/schemas/auth.schema";
import {
  verifyPortalAccessAction,
  type LoginPortal,
} from "@/features/authentication/actions/auth-portal.actions";
import { resolveSafeNextPath } from "@/features/authentication/utils/safe-next-path.utils";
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

const PORTAL_META: Record<
  LoginPortal,
  {
    title: string;
    description: string;
    demos: { label: string; email: string; password: string }[];
  }
> = {
  customer: {
    title: "Customer Sign in",
    description: "Sign in to browse the menu, place orders, and track delivery.",
    demos: [
      {
        label: "Use Customer",
        email: "customer@kusinacentral.ph",
        password: "Customer123!",
      },
    ],
  },
  admin: {
    title: "Admin Portal Sign in",
    description: "Restricted to Kusina Central system administrators.",
    demos: [
      {
        label: "Use Admin",
        email: "admin@kusinacentral.ph",
        password: "Admin1234!",
      },
    ],
  },
  staff: {
    title: "Staff Portal Sign in",
    description: "Sign in for Managers, Cashiers (POS), Kitchen (KDS), and Riders.",
    demos: [
      {
        label: "Manager",
        email: "manager@kusinacentral.ph",
        password: "Staff123!",
      },
      {
        label: "Cashier",
        email: "cashier@kusinacentral.ph",
        password: "Staff123!",
      },
      {
        label: "Kitchen",
        email: "kitchen@kusinacentral.ph",
        password: "Staff123!",
      },
      {
        label: "Rider",
        email: "rider@kusinacentral.ph",
        password: "Staff123!",
      },
    ],
  },
};

export function SignInForm({ portal = "customer" }: { portal?: LoginPortal }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const safeNext = resolveSafeNextPath(rawNext, portal);
  const [serverError, setServerError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const meta = PORTAL_META[portal];

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function handleSignInSubmit(values: SignInInput) {
    setServerError(null);
    setUnverifiedEmail(null);
    const result = await signIn.email({
      email: values.email,
      password: values.password,
    });

    if (result.error) {
      const errCode = result.error.code;
      const errStatus = result.error.status;
      const errMsg = result.error.message ?? "Invalid email or password.";
      const isUnverified =
        errCode === "EMAIL_NOT_VERIFIED" ||
        errStatus === 403 ||
        errMsg.toLowerCase().includes("verif");

      if (isUnverified) {
        setUnverifiedEmail(values.email);
        const msg =
          "Your email address is not verified yet. Please activate your account before signing in.";
        setServerError(msg);
        toast.error(msg);
        return;
      }

      setServerError(errMsg);
      toast.error(errMsg);
      return;
    }

    const portalCheck = await verifyPortalAccessAction(portal);
    if (!portalCheck.ok) {
      await signOut();
      setServerError(portalCheck.error);
      toast.error(portalCheck.error);
      return;
    }

    toast.success("Welcome back!");
    router.push(safeNext ?? portalCheck.redirectTo);
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">{meta.title}</CardTitle>
        <CardDescription>{meta.description}</CardDescription>
      </CardHeader>
      <form
        onSubmit={handleSubmit(handleSignInSubmit)}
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
              {unverifiedEmail ? (
                <Link
                  href={`${ROUTES.AUTH.VERIFY_EMAIL}?email=${encodeURIComponent(unverifiedEmail)}`}
                  className="inline-block font-medium underline underline-offset-4"
                >
                  Resend activation email
                </Link>
              ) : null}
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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="password">
                Password <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Link
                href={ROUTES.AUTH.FORGOT_PASSWORD}
                className="text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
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
            Sign in
          </Button>

          <div className="w-full rounded-lg border bg-muted/40 p-3 text-xs">
            <p className="mb-2 font-medium text-foreground">Demo Accounts</p>
            <div className="flex flex-wrap gap-2">
              {meta.demos.map((demo) => (
                <Button
                  key={demo.email}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => {
                    setValue("email", demo.email);
                    setValue("password", demo.password);
                  }}
                >
                  {demo.label}
                </Button>
              ))}
            </div>
          </div>

          {portal === "customer" ? (
            <p className="text-center text-xs text-muted-foreground">
              New to Kusina Central?{" "}
              <Link
                href={ROUTES.AUTH.SIGN_UP}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          ) : null}

          <div className="flex flex-wrap justify-center gap-3 pt-1 text-xs text-muted-foreground">
            {portal !== "customer" && (
              <Link href={ROUTES.AUTH.SIGN_IN} className="hover:text-foreground hover:underline">
                Customer Sign in
              </Link>
            )}
            {portal !== "staff" && (
              <Link href={ROUTES.AUTH.STAFF_SIGN_IN} className="hover:text-foreground hover:underline">
                Staff Sign in
              </Link>
            )}
            {portal !== "admin" && (
              <Link href={ROUTES.AUTH.ADMIN_SIGN_IN} className="hover:text-foreground hover:underline">
                Admin Sign in
              </Link>
            )}
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
