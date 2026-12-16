import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/rbac";
import { SignInForm } from "@/features/authentication/components/sign-in-form";

export const metadata: Metadata = {
  title: "Staff Sign in | Kusina Central",
  description: "Staff sign in for Managers, Cashiers, Kitchen, and Riders.",
};

export default async function StaffSignInPage() {
  await redirectIfAuthenticated();
  return <SignInForm portal="staff" />;
}
