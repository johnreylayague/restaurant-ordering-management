import { getRouteMetadata } from "@/features/seo/services/seo.service";
import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/features/authentication/services/access-control.service";
import { SignInForm } from "@/features/authentication/components/sign-in-form";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/admin/sign-in");
}

export default async function AdminSignInPage() {
  await redirectIfAuthenticated();
  return <SignInForm portal="admin" />;
}
