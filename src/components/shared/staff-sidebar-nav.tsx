"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuBoxes,
  LuChartBar,
  LuChefHat,
  LuClipboardList,
  LuLayoutDashboard,
  LuMonitor,
  LuSettings,
  LuShoppingBag,
  LuTruck,
  LuUsers,
  LuUtensils,
} from "react-icons/lu";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/staff", label: "Dashboard", icon: LuLayoutDashboard, exact: true },
  { href: "/staff/orders", label: "Orders", icon: LuShoppingBag },
  { href: "/staff/pos", label: "POS", icon: LuMonitor },
  { href: "/staff/kds", label: "Kitchen Display", icon: LuChefHat },
  { href: "/staff/menu", label: "Menu & Catalog", icon: LuUtensils },
  { href: "/staff/inventory", label: "Inventory", icon: LuBoxes },
  { href: "/staff/tables", label: "Tables", icon: LuClipboardList },
  { href: "/staff/delivery", label: "Delivery", icon: LuTruck },
  { href: "/staff/customers", label: "Customers", icon: LuUsers },
  { href: "/staff/reports", label: "Reports", icon: LuChartBar },
  { href: "/staff/settings", label: "Settings", icon: LuSettings },
];

export function StaffSidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Staff navigation" className="flex-1 space-y-1 p-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
