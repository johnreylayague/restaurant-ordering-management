import { describe, expect, it } from "vitest";
import {
  PERMISSIONS,
  hasAnyPermission,
  hasPermission,
} from "@/features/authentication/constants/permissions.constants";
import {
  signInSchema,
  signUpSchema,
} from "@/features/authentication/schemas/auth.schema";
import {
  createPageSchema,
  isReservedPagePath,
  updatePageSchema,
} from "@/features/rbac/schemas/rbac.schema";

describe("RBAC permission helpers", () => {
  it("checks single permissions against both Sets and arrays", () => {
    const permSet = new Set<string>([PERMISSIONS.KDS_VIEW, PERMISSIONS.ORDERS_VIEW]);
    expect(hasPermission(permSet, PERMISSIONS.KDS_VIEW)).toBe(true);
    expect(hasPermission(permSet, PERMISSIONS.ADMIN_ACCESS)).toBe(false);

    const permArray = [PERMISSIONS.CUSTOMER_ACCESS];
    expect(hasPermission(permArray, PERMISSIONS.CUSTOMER_ACCESS)).toBe(true);
    expect(hasPermission(permArray, PERMISSIONS.PAYMENTS_REFUND)).toBe(false);
  });

  it("checks whether any required permission is present", () => {
    const customerPerms = new Set<string>([
      PERMISSIONS.CUSTOMER_ACCESS,
      PERMISSIONS.CUSTOMER_PROFILE_VIEW,
    ]);
    expect(
      hasAnyPermission(customerPerms, [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.POS_VIEW,
        PERMISSIONS.KDS_VIEW,
      ]),
    ).toBe(false);
    expect(
      hasAnyPermission(customerPerms, [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.CUSTOMER_ACCESS,
      ]),
    ).toBe(true);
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

  it("enforces isPublic and requiredPermissionId mutual rules in createPageSchema", () => {
    const publicWithPerm = createPageSchema.safeParse({
      pathPattern: "/about",
      displayName: "About Us",
      isPublic: true,
      requiredPermissionId: 1,
    });
    expect(publicWithPerm.success).toBe(false);

    const publicWithoutPerm = createPageSchema.safeParse({
      pathPattern: "/about",
      displayName: "About Us",
      isPublic: true,
      requiredPermissionId: null,
    });
    expect(publicWithoutPerm.success).toBe(true);

    const privateWithoutPerm = createPageSchema.safeParse({
      pathPattern: "/private-page",
      displayName: "Private Page",
      isPublic: false,
      requiredPermissionId: null,
    });
    expect(privateWithoutPerm.success).toBe(false);
  });

  it("enforces isPublic and requiredPermissionId mutual rules in updatePageSchema", () => {
    const publicWithPerm = updatePageSchema.safeParse({
      id: 1,
      pathPattern: "/about",
      displayName: "About Us",
      isPublic: true,
      requiredPermissionId: 2,
    });
    expect(publicWithPerm.success).toBe(false);

    const publicWithoutPerm = updatePageSchema.safeParse({
      id: 1,
      pathPattern: "/about",
      displayName: "About Us",
      isPublic: true,
      requiredPermissionId: null,
    });
    expect(publicWithoutPerm.success).toBe(true);

    const privateWithoutPerm = updatePageSchema.safeParse({
      id: 1,
      pathPattern: "/private-page",
      displayName: "Private Page",
      isPublic: false,
      requiredPermissionId: null,
    });
    expect(privateWithoutPerm.success).toBe(false);
  });
});
