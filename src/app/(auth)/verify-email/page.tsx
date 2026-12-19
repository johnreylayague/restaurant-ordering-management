import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { VerifyEmailCard } from "@/features/authentication/components/verify-email-card";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata(ROUTES.AUTH.VERIFY_EMAIL);
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; error?: string }>;
}) {
  await requireActivePage(ROUTES.AUTH.VERIFY_EMAIL);
  await redirectIfAuthenticated();
  const params = await searchParams;
  return <VerifyEmailCard initialEmail={params.email} error={params.error} />;
}
