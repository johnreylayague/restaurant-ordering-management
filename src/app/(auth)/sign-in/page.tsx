import type { Metadata } from "next";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/rbac";
import { SignInForm } from "@/features/authentication/components/sign-in-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function SignInPage() {
  await requireActivePage("/sign-in");
  await redirectIfAuthenticated();
  return <SignInForm />;
}
