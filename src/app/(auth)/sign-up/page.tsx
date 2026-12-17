import type { Metadata } from "next";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/rbac";
import { SignUpForm } from "@/features/authentication/components/sign-up-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account",
};

export default async function SignUpPage() {
  await requireActivePage("/sign-up");
  await redirectIfAuthenticated();
  return <SignUpForm />;
}
