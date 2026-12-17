import type { Metadata } from "next";
import {
  redirectIfAuthenticated,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { SignInForm } from "@/features/authentication/components/sign-in-form";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff Sign in | Kusina Central",
  description: "Staff sign in for Managers, Cashiers, Kitchen, and Riders.",
};

export default async function StaffSignInPage() {
  await requireActivePage(ROUTES.AUTH.STAFF_SIGN_IN);
  await redirectIfAuthenticated();
  return <SignInForm portal="staff" />;
}
