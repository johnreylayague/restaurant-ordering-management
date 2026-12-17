import type { IconType } from "react-icons";
import {
  LuBoxes,
  LuChartBar,
  LuChefHat,
  LuClipboardList,
  LuFileCode2,
  LuFileText,
  LuHouse,
  LuLayoutDashboard,
  LuMonitor,
  LuReceipt,
  LuSettings,
  LuShieldCheck,
  LuShoppingBag,
  LuTruck,
  LuUser,
  LuUserCheck,
  LuUsers,
  LuUtensils,
} from "react-icons/lu";
import type { NavTreeNode } from "@/features/rbac/services/evaluator";

const SIDEBAR_NAV_ICONS: Record<string, IconType> = {
  "/": LuHouse,
  "/menu": LuUtensils,
  "/customer/orders": LuReceipt,
  "/customer/orders/[id]": LuFileText,
  "/customer/profile": LuUser,
  "/staff": LuLayoutDashboard,
  "/staff/orders": LuShoppingBag,
  "/staff/pos": LuMonitor,
  "/staff/kds": LuChefHat,
  "/staff/menu": LuUtensils,
  "/staff/inventory": LuBoxes,
  "/staff/tables": LuClipboardList,
  "/staff/delivery": LuTruck,
  "/staff/customers": LuUsers,
  "/staff/reports": LuChartBar,
  "/staff/settings": LuSettings,
  "/admin/staff": LuUserCheck,
  "/admin/rbac": LuShieldCheck,
  "/admin/pages": LuFileText,
  LuHouse,
  LuReceipt,
  LuUser,
  LuLayoutDashboard,
  LuShoppingBag,
  LuMonitor,
  LuChefHat,
  LuUtensils,
  LuBoxes,
  LuClipboardList,
  LuTruck,
  LuUsers,
  LuChartBar,
  LuSettings,
  LuUserCheck,
  LuShieldCheck,
  LuFileText,
};

export function resolveSidebarNavIcon(node: NavTreeNode): IconType {
  if (node.icon && SIDEBAR_NAV_ICONS[node.icon]) {
    return SIDEBAR_NAV_ICONS[node.icon];
  }
  if (SIDEBAR_NAV_ICONS[node.pathPattern]) {
    return SIDEBAR_NAV_ICONS[node.pathPattern];
  }
  return LuFileCode2;
}
