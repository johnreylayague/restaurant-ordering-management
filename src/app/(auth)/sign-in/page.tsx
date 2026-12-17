import type { Metadata } from "next";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { SignInForm } from "@/features/authentication/components/sign-in-form";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function SignInPage() {
  await requireActivePage(ROUTES.AUTH.SIGN_IN);
  await redirectIfAuthenticated();
  return <SignInForm />;
}
