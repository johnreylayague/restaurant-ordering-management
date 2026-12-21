import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/access-control.service";
import { SignUpForm } from "@/features/authentication/components/sign-up-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign Up",
  robots: { index: false, follow: false },
};

export default async function SignUpPage() {
  await redirectIfAuthenticated();
  return <SignUpForm />;
}
