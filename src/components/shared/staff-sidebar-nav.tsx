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
import {
  PERMISSIONS,
  hasPermission,
  type PermissionCode,
} from "@/features/authentication/constants/permissions";

interface StaffNavItem {
  href: string;
  label: string;
  icon: typeof LuLayoutDashboard;
  permission: PermissionCode;
  exact?: boolean;
}

const navItems: StaffNavItem[] = [
  {
    href: "/staff",
    label: "Dashboard",
    icon: LuLayoutDashboard,
    permission: PERMISSIONS.ADMIN_ACCESS,
    exact: true,
  },
  {
    href: "/staff/orders",
    label: "Orders",
    icon: LuShoppingBag,
    permission: PERMISSIONS.ORDERS_MANAGE,
  },
  {
    href: "/staff/pos",
    label: "POS",
    icon: LuMonitor,
    permission: PERMISSIONS.POS_ACCESS,
  },
  {
    href: "/staff/kds",
    label: "Kitchen Display",
    icon: LuChefHat,
    permission: PERMISSIONS.KDS_ACCESS,
  },
  {
    href: "/staff/menu",
    label: "Menu & Catalog",
    icon: LuUtensils,
    permission: PERMISSIONS.MENU_MANAGE,
  },
  {
    href: "/staff/inventory",
    label: "Inventory",
    icon: LuBoxes,
    permission: PERMISSIONS.INVENTORY_VIEW,
  },
  {
    href: "/staff/tables",
    label: "Tables",
    icon: LuClipboardList,
    permission: PERMISSIONS.TABLES_MANAGE,
  },
  {
    href: "/staff/delivery",
    label: "Delivery",
    icon: LuTruck,
    permission: PERMISSIONS.DELIVERY_MANAGE,
  },
  {
    href: "/staff/customers",
    label: "Customers",
    icon: LuUsers,
    permission: PERMISSIONS.CUSTOMERS_VIEW,
  },
  {
    href: "/staff/reports",
    label: "Reports",
    icon: LuChartBar,
    permission: PERMISSIONS.REPORTS_VIEW,
  },
  {
    href: "/staff/settings",
    label: "Settings",
    icon: LuSettings,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
];

export function StaffSidebarNav({
  permissions,
}: {
  permissions: readonly string[];
}) {
  const pathname = usePathname();
  const visibleItems = navItems.filter((item) =>
    hasPermission(permissions, item.permission),
  );

  return (
    <nav aria-label="Staff navigation" className="flex-1 space-y-1 p-3">
      {visibleItems.map((item) => {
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
