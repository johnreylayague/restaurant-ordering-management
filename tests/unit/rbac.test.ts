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

describe("RBAC permissions matrix", () => {
  it("grants admin all permissions", () => {
    const adminPerms = new Set(DEFAULT_ROLE_PERMISSIONS.admin);
    for (const perm of Object.values(PERMISSIONS)) {
      expect(hasPermission(adminPerms, perm)).toBe(true);
    }
  });

  it("restricts kitchen staff to KDS and order viewing only", () => {
    const kitchenPerms = new Set(DEFAULT_ROLE_PERMISSIONS.kitchen);
    expect(hasPermission(kitchenPerms, PERMISSIONS.KDS_ACCESS)).toBe(true);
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
        PERMISSIONS.POS_ACCESS,
        PERMISSIONS.KDS_ACCESS,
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
