import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/rbac";
import { SignInForm } from "@/features/authentication/components/sign-in-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function SignInPage() {
  await redirectIfAuthenticated();
  return <SignInForm />;
}
