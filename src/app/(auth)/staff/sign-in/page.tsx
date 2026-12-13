import type { Metadata } from "next";
import { SignInForm } from "@/features/authentication/components/sign-in-form";

export const metadata: Metadata = {
  title: "Staff Sign in | Kusina Central",
  description: "Staff sign in for Managers, Cashiers, Kitchen, and Riders.",
};

export default function StaffSignInPage() {
  return <SignInForm portal="staff" />;
}
