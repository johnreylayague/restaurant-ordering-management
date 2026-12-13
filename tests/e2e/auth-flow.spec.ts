import { expect, test } from "@playwright/test";

test.describe("Authenticated Admin & Staff User Flow", () => {
  test("signs in as admin, visits admin/staff and staff operations routes, and signs out", async ({
    page,
  }) => {
    await page.goto("/admin/sign-in");

    await page.getByRole("button", { name: "Use Admin" }).click();
    await expect(page.getByLabel("Email")).toHaveValue("admin@kusinacentral.ph");
    await page.getByRole("button", { name: "Sign in" }).click();

    // Redirects to Admin Staff & RBAC after login
    await expect(page).toHaveURL(/\/admin\/staff$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Staff & RBAC" }),
    ).toBeVisible();

    // Visit Staff Operations Dashboard
    await page.goto("/staff");
    await expect(
      page.getByRole("heading", { level: 1, name: "Operations Dashboard" }),
    ).toBeVisible();

    // Visit Menu & Catalog
    await page.goto("/staff/menu");
    await expect(
      page.getByRole("heading", { level: 1, name: "Menu & Catalog" }),
    ).toBeVisible();

    // Visit POS
    await page.goto("/staff/pos");
    await expect(
      page.getByRole("heading", { level: 1, name: "Point of Sale (POS)" }),
    ).toBeVisible();

    // Visit KDS
    await page.goto("/staff/kds");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Kitchen Display System (KDS)",
      }),
    ).toBeVisible();

    // Sign out and verify protected routes redirect again
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/sign-in$/);

    await page.goto("/admin/staff");
    await expect(page).toHaveURL(/\/sign-in$/);
  });
});
