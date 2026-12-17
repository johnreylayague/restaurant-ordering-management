"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuChevronDown, LuFileText, LuLogOut, LuReceipt, LuUser } from "react-icons/lu";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { NavTreeNode } from "@/features/rbac/services/evaluator";

interface UserMenuProps {
  name: string;
  email: string;
  items?: NavTreeNode[];
}

function renderItemIcon(icon: string | null) {
  if (icon === "LuUser") {
    return <LuUser className="mr-2 h-4 w-4" aria-hidden="true" />;
  }
  if (icon === "LuReceipt") {
    return <LuReceipt className="mr-2 h-4 w-4" aria-hidden="true" />;
  }
  return <LuFileText className="mr-2 h-4 w-4" aria-hidden="true" />;
}

export function UserMenu({ name, email, items = [] }: UserMenuProps) {
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    toast.success("Signed out.");
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" className="gap-1.5" />
        }
      >
        <LuUser className="h-4 w-4" aria-hidden="true" />
        <span className="max-w-35 truncate">{name}</span>
        <LuChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <div className="px-2 py-1.5">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
        {items.length > 0 && (
          <>
            <DropdownMenuSeparator />
            {items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                render={<Link href={item.pathPattern} />}
              >
                {renderItemIcon(item.icon)}
                {item.displayName}
              </DropdownMenuItem>
            ))}
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LuLogOut className="mr-2 h-4 w-4" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
