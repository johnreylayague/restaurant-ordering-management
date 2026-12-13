import Link from "next/link";
import type { ReactNode } from "react";
import { LuUtensilsCrossed } from "react-icons/lu";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>Kusina Central</span>
      </Link>
      <main className="w-full max-w-md">{children}</main>
    </div>
  );
}
