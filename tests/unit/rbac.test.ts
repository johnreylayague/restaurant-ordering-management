import { describe, expect, it } from "vitest";
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSIONS,
  hasAnyPermission,
  hasPermission,
} from "@/features/authentication/constants/permissions";
import {
  signInSchema,
  signUpSchema,
} from "@/features/authentication/schemas/auth.schema";
import {
  createPageSchema,
  isReservedPagePath,
} from "@/features/rbac/schemas/rbac.schema";

describe("RBAC permissions matrix", () => {
  it("grants admin all permissions", () => {
    const adminPerms = new Set(DEFAULT_ROLE_PERMISSIONS.admin);
    for (const perm of Object.values(PERMISSIONS)) {
      expect(hasPermission(adminPerms, perm)).toBe(true);
    }
  });

  it("restricts kitchen staff to KDS and order viewing only", () => {
    const kitchenPerms = new Set(DEFAULT_ROLE_PERMISSIONS.kitchen);
    expect(hasPermission(kitchenPerms, PERMISSIONS.KDS_VIEW)).toBe(true);
    expect(hasPermission(kitchenPerms, PERMISSIONS.ADMIN_ACCESS)).toBe(false);
    expect(hasPermission(kitchenPerms, PERMISSIONS.PAYMENTS_REFUND)).toBe(
      false,
    );
  });

  it("grants customer no administrative permissions", () => {
    const customerPerms = new Set(DEFAULT_ROLE_PERMISSIONS.customer);
    expect(
      hasAnyPermission(customerPerms, [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.POS_VIEW,
        PERMISSIONS.KDS_VIEW,
      ]),
    ).toBe(false);
  });
});

describe("Auth Zod validation schemas", () => {
  it("rejects invalid email and short passwords on sign-in", () => {
    const result = signInSchema.safeParse({
      email: "not-an-email",
      password: "123",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid sign-up payloads", () => {
    const result = signUpSchema.safeParse({
      name: "Juan Dela Cruz",
      email: "juan@example.com",
      password: "StrongPassword123!",
    });
    expect(result.success).toBe(true);
  });
});

describe("RBAC page reserved path validation", () => {
  it("flags reserved first path segments regardless of case", () => {
    expect(isReservedPagePath("/admin/hello")).toBe(true);
    expect(isReservedPagePath("/staff/premetive")).toBe(true);
    expect(isReservedPagePath("/Admin/Test")).toBe(true);
    expect(isReservedPagePath("/api/orders")).toBe(true);
    expect(isReservedPagePath("/about")).toBe(false);
    expect(isReservedPagePath("/administration")).toBe(false);
  });

  it("rejects reserved paths in createPageSchema and allows normal paths", () => {
    const rejected = createPageSchema.safeParse({
      pathPattern: "/admin/hello",
      displayName: "Admin Hello",
    });
    expect(rejected.success).toBe(false);

    const allowed = createPageSchema.safeParse({
      pathPattern: "/about",
      displayName: "About Us",
      isPublic: true,
    });
    expect(allowed.success).toBe(true);

    const missingPerm = createPageSchema.safeParse({
      pathPattern: "/private-page",
      displayName: "Private Page",
      isPublic: false,
    });
    expect(missingPerm.success).toBe(false);
  });
});
