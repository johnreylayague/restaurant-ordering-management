"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuLogIn } from "react-icons/lu";
import { signOut } from "@/lib/auth-client";
import { clearActivePortalCookieAction } from "@/features/authentication/actions/auth-portal.actions";
import { Button } from "@/components/ui/button";

export function SwitchAccountButton({ signInHref }: { signInHref: string }) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSwitchAccount() {
    setIsSigningOut(true);
    try {
      await signOut();
      await clearActivePortalCookieAction();
      router.push(signInHref);
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <Button onClick={handleSwitchAccount} disabled={isSigningOut}>
      <LuLogIn className="mr-2 h-4 w-4" aria-hidden="true" />
      {isSigningOut ? "Switching..." : "Switch Account"}
    </Button>
  );
}
