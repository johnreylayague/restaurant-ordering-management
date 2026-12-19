import { getRouteMetadata } from "@/features/seo/services/seo.service";
import type { Metadata } from "next";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { SignUpForm } from "@/features/authentication/components/sign-up-form";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/sign-up");
}

export default async function SignUpPage() {
  await requireActivePage(ROUTES.AUTH.SIGN_UP);
  await redirectIfAuthenticated();
  return <SignUpForm />;
}
