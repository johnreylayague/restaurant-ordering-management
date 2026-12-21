import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/access-control.service";
import { VerifyEmailCard } from "@/features/authentication/components/verify-email-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verify Email",
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; error?: string }>;
}) {
  await redirectIfAuthenticated();
  const params = await searchParams;
  return <VerifyEmailCard initialEmail={params.email} error={params.error} />;
}
