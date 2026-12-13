import type { Metadata } from "next";
import { SignInForm } from "@/features/authentication/components/sign-in-form";

export const metadata: Metadata = {
  title: "Admin Sign in | Kusina Central",
  description: "Administrator sign in for Kusina Central.",
};

export default function AdminSignInPage() {
  return <SignInForm portal="admin" />;
}
