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
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";

const SIDEBAR_NAV_ICONS: Record<string, IconType> = {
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
  return LuFileCode2;
}
