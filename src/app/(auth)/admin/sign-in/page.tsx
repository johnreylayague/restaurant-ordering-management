import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/access-control.service";
import { SignInForm } from "@/features/authentication/components/sign-in-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign in | Kusina Central",
  description: "Administrator sign in for Kusina Central.",
};

export default async function AdminSignInPage() {
  await redirectIfAuthenticated();
  return <SignInForm portal="admin" />;
}
