import { describe, expect, it } from "vitest";
import { resolveSafeNextPath } from "@/features/authentication/utils/safe-next-path.utils";

describe("resolveSafeNextPath", () => {
  it("allows valid same-portal paths including query strings", () => {
    expect(resolveSafeNextPath("/admin/rbac?tab=roles", "admin")).toBe(
      "/admin/rbac?tab=roles",
    );
    expect(resolveSafeNextPath("/staff/pos?table=3", "staff")).toBe(
      "/staff/pos?table=3",
    );
    expect(resolveSafeNextPath("/customer/profile?q=manila", "customer")).toBe(
      "/customer/profile?q=manila",
    );
    expect(resolveSafeNextPath("/customer/orders/42", "customer")).toBe(
      "/customer/orders/42",
    );
  });

  it("rejects cross-portal paths", () => {
    expect(resolveSafeNextPath("/staff/pos", "admin")).toBeNull();
    expect(resolveSafeNextPath("/customer/profile", "admin")).toBeNull();
    expect(resolveSafeNextPath("/admin/rbac", "staff")).toBeNull();
    expect(resolveSafeNextPath("/customer/profile", "staff")).toBeNull();
    expect(resolveSafeNextPath("/admin/rbac", "customer")).toBeNull();
    expect(resolveSafeNextPath("/staff/pos", "customer")).toBeNull();
  });

  it("rejects open-redirect payloads and auth routes", () => {
    expect(resolveSafeNextPath("https://evil.com", "customer")).toBeNull();
    expect(resolveSafeNextPath("//evil.com/admin", "admin")).toBeNull();
    expect(resolveSafeNextPath("/\\evil.com", "customer")).toBeNull();
    expect(resolveSafeNextPath("/admin/sign-in", "admin")).toBeNull();
    expect(resolveSafeNextPath("/staff/sign-in", "staff")).toBeNull();
    expect(resolveSafeNextPath("/sign-in", "customer")).toBeNull();
    expect(resolveSafeNextPath("/sign-up", "customer")).toBeNull();
    expect(resolveSafeNextPath(null, "customer")).toBeNull();
    expect(resolveSafeNextPath("", "customer")).toBeNull();
  });
});
