import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowLeft, LuFolderX } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/features/authentication/components/sign-out-button";

export const metadata: Metadata = {
  title: "No Pages Assigned",
  description:
    "Your account does not have any active pages assigned in this portal yet.",
  robots: { index: false, follow: false },
};

export default function NoPagesAssignedPage() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <LuFolderX className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">
        No Navigation Available
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        No Pages Assigned Yet
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your account does not currently have any active pages assigned in this
        portal. Please contact an administrator to grant access.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          variant="outline"
        >
          <LuArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
          Back to Home
        </Button>
        <SignOutButton variant="default" size="default" className="" />
      </div>
    </main>
  );
}
