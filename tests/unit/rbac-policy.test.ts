import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import {
  PERMISSIONS,
  RBAC_ERROR_CODES,
  SYSTEM_PROTECTED_PATHS,
} from "@/features/rbac/constants/rbac.constants";
import {
  RbacPolicyError,
  ensureAdminCorePermissions,
  ensurePageCanBeDeleted,
  ensurePageCanBeUpdated,
  ensurePermissionCanBeDeleted,
  ensurePermissionCanBeUpdated,
  ensureRoleCanBeDeleted,
  ensureRoleCanBeUpdated,
  evaluateUserAccessLockout,
} from "@/features/rbac/services/rbac-guard.service";

describe("RBAC Policy Guards", () => {
  it("protects system roles from deletion and slug renaming", () => {
    expect(() => ensureRoleCanBeDeleted("admin")).toThrowError(RbacPolicyError);
    expect(() => ensureRoleCanBeDeleted("cashier")).toThrowError(RbacPolicyError);
    expect(() => ensureRoleCanBeDeleted("custom-supervisor")).not.toThrow();

    expect(() => ensureRoleCanBeUpdated("admin", "super-admin")).toThrowError(
      RbacPolicyError,
    );
    expect(() => ensureRoleCanBeUpdated("admin", "admin")).not.toThrow();
    expect(() => ensureRoleCanBeUpdated("custom-role", "renamed-role")).not.toThrow();
  });

  it("protects core system and codebase permissions from deletion or code renaming", () => {
    expect(() => ensurePermissionCanBeDeleted(PERMISSIONS.RBAC_VIEW)).toThrowError(
      RbacPolicyError,
    );
    expect(() => ensurePermissionCanBeDeleted(PERMISSIONS.ORDERS_VIEW)).toThrowError(
      RbacPolicyError,
    );
    expect(() => ensurePermissionCanBeDeleted("custom.report")).not.toThrow();

    expect(() =>
      ensurePermissionCanBeUpdated(PERMISSIONS.ORDERS_VIEW, "orders.read"),
    ).toThrowError(RbacPolicyError);
    expect(() =>
      ensurePermissionCanBeUpdated(PERMISSIONS.ORDERS_VIEW, PERMISSIONS.ORDERS_VIEW),
    ).not.toThrow();
    expect(() =>
      ensurePermissionCanBeUpdated("custom.report", "custom.reports"),
    ).not.toThrow();
  });

  it("ensures admin role always retains CORE_SYSTEM_PERMISSIONS", () => {
    expect(() =>
      ensureAdminCorePermissions("admin", [PERMISSIONS.ADMIN_ACCESS]),
    ).toThrowError(RbacPolicyError);

    expect(() =>
      ensureAdminCorePermissions("admin", [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.RBAC_VIEW,
        PERMISSIONS.RBAC_CREATE,
        PERMISSIONS.RBAC_UPDATE,
        PERMISSIONS.RBAC_DELETE,
      ]),
    ).not.toThrow();

    expect(() => ensureAdminCorePermissions("manager", [])).not.toThrow();
  });

  it("prevents self-lockout and removing the last active RBAC manager", () => {
    try {
      evaluateUserAccessLockout({
        actorId: "user-1",
        targetUserId: "user-1",
        targetWillHaveRbacUpdate: false,
        otherActiveRbacManagerExists: true,
      });
      expect.fail("Expected self-lockout error");
    } catch (err) {
      expect(err).toBeInstanceOf(RbacPolicyError);
      expect((err as RbacPolicyError).code).toBe(
        RBAC_ERROR_CODES.SELF_LOCKOUT_PREVENTED,
      );
    }

    try {
      evaluateUserAccessLockout({
        actorId: "user-1",
        targetUserId: "user-2",
        targetWillHaveRbacUpdate: false,
        otherActiveRbacManagerExists: false,
      });
      expect.fail("Expected last-manager error");
    } catch (err) {
      expect(err).toBeInstanceOf(RbacPolicyError);
      expect((err as RbacPolicyError).code).toBe(
        RBAC_ERROR_CODES.LAST_RBAC_MANAGER_PREVENTED,
      );
    }

    expect(() =>
      evaluateUserAccessLockout({
        actorId: "user-1",
        targetUserId: "user-2",
        targetWillHaveRbacUpdate: false,
        otherActiveRbacManagerExists: true,
      }),
    ).not.toThrow();
  });

  describe("page guards", () => {
    const protectedPath = Array.from(SYSTEM_PROTECTED_PATHS)[0];
    const nonProtectedPath = "/custom/promos";

    it("throws SYSTEM_PAGE_PROTECTED when deleting a protected path", () => {
      try {
        ensurePageCanBeDeleted(protectedPath);
        expect.fail("Expected SYSTEM_PAGE_PROTECTED error");
      } catch (err) {
        expect(err).toBeInstanceOf(RbacPolicyError);
        expect((err as RbacPolicyError).code).toBe(
          RBAC_ERROR_CODES.SYSTEM_PAGE_PROTECTED,
        );
      }
    });

    it("allows deleting a non-protected path", () => {
      expect(() => ensurePageCanBeDeleted(nonProtectedPath)).not.toThrow();
    });

    it("throws SYSTEM_PAGE_PROTECTED when deactivating a protected path", () => {
      try {
        ensurePageCanBeUpdated(protectedPath, { isActive: false });
        expect.fail("Expected SYSTEM_PAGE_PROTECTED error");
      } catch (err) {
        expect(err).toBeInstanceOf(RbacPolicyError);
        expect((err as RbacPolicyError).code).toBe(
          RBAC_ERROR_CODES.SYSTEM_PAGE_PROTECTED,
        );
      }
    });

    it("throws SYSTEM_PAGE_PROTECTED when renaming a protected path", () => {
      try {
        ensurePageCanBeUpdated(protectedPath, {
          pathPattern: "/renamed-protected-path",
        });
        expect.fail("Expected SYSTEM_PAGE_PROTECTED error");
      } catch (err) {
        expect(err).toBeInstanceOf(RbacPolicyError);
        expect((err as RbacPolicyError).code).toBe(
          RBAC_ERROR_CODES.SYSTEM_PAGE_PROTECTED,
        );
      }
    });

    it("allows updating a protected path when active and pathPattern is unchanged", () => {
      expect(() =>
        ensurePageCanBeUpdated(protectedPath, {
          isActive: true,
          pathPattern: protectedPath,
        }),
      ).not.toThrow();
    });

    it("allows deactivating or renaming a non-protected path", () => {
      expect(() =>
        ensurePageCanBeUpdated(nonProtectedPath, { isActive: false }),
      ).not.toThrow();
      expect(() =>
        ensurePageCanBeUpdated(nonProtectedPath, {
          pathPattern: "/custom/seasonal-promos",
        }),
      ).not.toThrow();
    });
  });
});
