import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { ResetPasswordForm } from "@/features/authentication/components/reset-password-form";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata(ROUTES.AUTH.RESET_PASSWORD);
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  await requireActivePage(ROUTES.AUTH.RESET_PASSWORD);
  await redirectIfAuthenticated();
  const params = await searchParams;
  return <ResetPasswordForm token={params.token} error={params.error} />;
}
