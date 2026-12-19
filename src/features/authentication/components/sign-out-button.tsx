"use client";

import { useRouter } from "next/navigation";
import { LuLogOut } from "react-icons/lu";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { clearActivePortalCookieAction } from "@/features/authentication/actions/auth-portal.actions";
import { ROUTES } from "@/lib/constants/routes";
import { Button } from "@/components/ui/button";

export function SignOutButton({
  className = "w-full justify-start text-muted-foreground hover:text-foreground",
  redirectTo = ROUTES.AUTH.SIGN_IN,
}: {
  className?: string;
  redirectTo?: string;
}) {
  const router = useRouter();

  async function handleSignOut() {
    await clearActivePortalCookieAction();
    await signOut();
    toast.success("Signed out.");
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSignOut}
      className={className}
    >
      <LuLogOut className="mr-2 h-4 w-4" aria-hidden="true" />
      Sign out
    </Button>
  );
}
