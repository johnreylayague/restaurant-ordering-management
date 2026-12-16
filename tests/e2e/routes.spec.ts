import { expect, test } from "@playwright/test";

test.describe("Customer & Admin route protection and rendering", () => {
  test("theme mode toggle switches between dark and light mode", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle theme" }).click();
    await page.getByRole("menuitem", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.getByRole("button", { name: "Toggle theme" }).click();
    await page.getByRole("menuitem", { name: "Light" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("customer menu page renders", async ({ page }) => {
    const response = await page.goto("/menu");
    expect(response?.status()).toBeLessThan(500);
    await expect(page.getByRole("heading", { name: "Our Menu" })).toBeVisible();
  });

  test("protected customer routes redirect unauthenticated users to sign-in", async ({
    page,
  }) => {
    for (const route of ["/customer/orders", "/customer/profile"]) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/sign-in/);
    }
  });

  test("protected admin and staff routes redirect unauthenticated users to sign-in", async ({
    page,
  }) => {
    const protectedRoutes = [
      "/admin/staff",
      "/staff",
      "/staff/orders",
      "/staff/pos",
      "/staff/kds",
      "/staff/menu",
      "/staff/inventory",
      "/staff/tables",
      "/staff/delivery",
      "/staff/customers",
      "/staff/reports",
      "/staff/settings",
    ];

    for (const route of protectedRoutes) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/sign-in/);
    }
  });
});
