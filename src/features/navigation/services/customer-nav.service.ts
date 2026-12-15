import "server-only";
import { cache } from "react";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import {
  buildNavTree,
  getPublicPages,
  getUserAccessiblePages,
  type EvaluatablePage,
  type NavTreeNode,
} from "@/features/rbac/services/evaluator";
import { resolvePortalScope } from "@/features/rbac/services/page-hierarchy";

export const getCustomerNavTree = cache(
  async (userId: string | null): Promise<NavTreeNode[]> => {
    const [publicPages, privatePages] = await Promise.all([
      getPublicPages(),
      userId
        ? getUserAccessiblePages(userId, PERMISSIONS.CUSTOMER_ACCESS)
        : Promise.resolve<EvaluatablePage[]>([]),
    ]);

    const visibleById = new Map<number, EvaluatablePage>();

    for (const page of publicPages) {
      if (
        page.showInNav &&
        resolvePortalScope(page.navPermissionCodes) === "customer"
      ) {
        visibleById.set(page.id, page);
      }
    }

    for (const page of privatePages) {
      if (
        page.showInNav &&
        resolvePortalScope(page.navPermissionCodes) === "customer"
      ) {
        visibleById.set(page.id, page);
      }
    }

    return buildNavTree(Array.from(visibleById.values()), "");
  },
);
