import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { ForgotPasswordForm } from "@/features/authentication/components/forgot-password-form";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata(ROUTES.AUTH.FORGOT_PASSWORD);
}

export default async function ForgotPasswordPage() {
  await requireActivePage(ROUTES.AUTH.FORGOT_PASSWORD);
  await redirectIfAuthenticated();
  return <ForgotPasswordForm />;
}
