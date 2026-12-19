import { getRouteMetadata } from "@/features/seo/services/seo.service";
import type { Metadata } from "next";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { SignInForm } from "@/features/authentication/components/sign-in-form";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/sign-in");
}

export default async function StaffSignInPage() {
  await requireActivePage(ROUTES.AUTH.STAFF_SIGN_IN);
  await redirectIfAuthenticated();
  return <SignInForm portal="staff" />;
}
