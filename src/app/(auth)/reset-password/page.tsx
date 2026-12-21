import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/access-control.service";
import { ResetPasswordForm } from "@/features/authentication/components/reset-password-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  await redirectIfAuthenticated();
  const params = await searchParams;
  return <ResetPasswordForm token={params.token} error={params.error} />;
}
