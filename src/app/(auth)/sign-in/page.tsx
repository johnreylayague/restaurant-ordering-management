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
  return getRouteMetadata("/sign-in");
}

export default async function SignInPage() {
  await requireActivePage(ROUTES.AUTH.SIGN_IN);
  await redirectIfAuthenticated();
  return <SignInForm />;
}
