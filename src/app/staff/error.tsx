"use client";

import { useEffect } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/ui/button";

export default function StaffError({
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
    <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-xl border bg-card p-8 text-center">
      <LuTriangleAlert
        className="mb-3 h-10 w-10 text-destructive"
        aria-hidden="true"
      />
      <h2 className="text-lg font-semibold text-foreground">
        Unable to load management view
      </h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        An unexpected error occurred. Try reloading this section.
      </p>
      <Button onClick={reset} className="mt-4">
        Retry
      </Button>
    </div>
  );
}
