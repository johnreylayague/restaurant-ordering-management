import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/rbac";
import { SignUpForm } from "@/features/authentication/components/sign-up-form";

export const metadata: Metadata = {
  title: "Create Account",
};

export default async function SignUpPage() {
  await redirectIfAuthenticated();
  return <SignUpForm />;
}
