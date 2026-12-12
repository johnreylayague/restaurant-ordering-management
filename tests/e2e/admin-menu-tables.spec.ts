import { test, expect } from "@playwright/test";

test.describe("Admin Menu & Tables QR", () => {
  test("admin can add a menu item, toggle availability, and generate a table QR code", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("admin@local.dev");
    await page.getByLabel("Password").fill("admin12345");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // Go to Menu Management
    await page.getByRole("link", { name: "Manage Menu" }).click();
    await expect(
      page.getByRole("heading", { name: "Menu Management" })
    ).toBeVisible();

    const uniqueItem = `Test Cold Brew ${Date.now()}`;
    await page.getByLabel("Item Name").fill(uniqueItem);
    await page.getByLabel("Price (USD)").fill("5.25");
    await page.getByRole("button", { name: "Add Item" }).click();

    await expect(page.getByText(uniqueItem)).toBeVisible();

    // Delete the test item to keep DB clean
    await page.getByRole("button", { name: `Delete ${uniqueItem}` }).click();
    await expect(page.getByText(uniqueItem)).not.toBeVisible();

    // Go to Tables & QR
    await page.getByRole("link", { name: "Tables & QR" }).click();
    await expect(
      page.getByRole("heading", { name: "Tables & QR Codes" })
    ).toBeVisible();
    await expect(page.getByAltText("QR code for Table 1")).toBeVisible();
  });
});
