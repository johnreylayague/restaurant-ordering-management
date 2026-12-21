"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LuArrowLeft, LuRefreshCw, LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin portal error:", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <LuTriangleAlert className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold tracking-wide text-destructive uppercase">
        Error
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Unable to load management view
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        An unexpected error occurred. Try reloading this section.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>
          <LuRefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/admin" />}
          variant="outline"
        >
          <LuArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
          Back to Admin
        </Button>
      </div>
    </main>
  );
}
