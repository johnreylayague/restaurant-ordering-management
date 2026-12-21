import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/access-control.service";
import { ForgotPasswordForm } from "@/features/authentication/components/forgot-password-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage() {
  await redirectIfAuthenticated();
  return <ForgotPasswordForm />;
}
