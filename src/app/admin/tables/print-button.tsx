"use client";

import { LuPrinter } from "react-icons/lu";
import { Button } from "@/components/ui/button";

export function PrintButton() {
  return (
    <Button
      variant="outline"
      size="sm"
      type="button"
      onClick={() => window.print()}
      className="print:hidden"
    >
      <LuPrinter className="h-4 w-4" aria-hidden="true" />
      Print QR Codes
    </Button>
  );
}
