import "server-only";
import { cache } from "react";
import {
  buildNavTree,
  getPublicPages,
  getUserAccessiblePages,
  type NavTreeNode,
} from "@/features/rbac/services/access-evaluation.service";

export const getCustomerNavTree = cache(async (): Promise<NavTreeNode[]> => {
  const publicPages = await getPublicPages();
  return buildNavTree(
    publicPages.filter((page) => page.showInNav),
    "",
  );
});

export const getCustomerAccountNavTree = cache(
  async (userId: string | null): Promise<NavTreeNode[]> => {
    if (!userId) {
      return [];
    }

    const privatePages = await getUserAccessiblePages(userId);

    return buildNavTree(
      privatePages.filter(
        (page) =>
          page.showInNav &&
          (page.pathPattern === "/customer" ||
            page.pathPattern.startsWith("/customer/")),
      ),
      "",
    );
  },
);
