"use client";

import { LuTriangleAlert } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

interface AdminSeoErrorProps {
  reset: () => void;
}

export default function AdminSeoError({ reset }: AdminSeoErrorProps) {
  function handleRetry() {
    reset();
  }

  return (
    <EmptyState
      icon={<LuTriangleAlert className="h-6 w-6" aria-hidden="true" />}
      title="Unable to load SEO settings"
      description="Something went wrong while loading the route SEO directory. Please try again."
      action={
        <Button type="button" variant="outline" onClick={handleRetry}>
          Try Again
        </Button>
      }
    />
  );
}
