import { test, expect } from "@playwright/test";

test.describe("Customer QR Ordering & Admin Queue", () => {
  test("customer places an order from /menu?table=1 and admin advances its status", async ({
    page,
  }) => {
    // 1. Customer opens QR link for Table 1
    await page.goto("/menu?table=1");
    await expect(page.getByRole("heading", { name: "Menu" })).toBeVisible();

    // 2. Add the first available item to cart and place order
    await page
      .getByRole("button", { name: /^Add .* to cart$/ })
      .first()
      .click();
    await page
      .getByRole("button", { name: "Place Order (Pay at Counter)" })
      .click();

    // 3. Redirected to /orders/[code] with PENDING status
    await expect(page).toHaveURL(/\/orders\/ORD-/);
    const orderUrl = page.url();
    const orderCode = orderUrl.split("/orders/")[1];
    await expect(page.getByText("Table #1", { exact: true })).toBeVisible();
    await expect(page.getByText("PENDING").first()).toBeVisible();

    // 4. Admin logs in and updates the order to PREPARING
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("admin@local.dev");
    await page.getByLabel("Password").fill("admin12345");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page.getByRole("link", { name: "Open Orders" }).click();
    await expect(page.getByText(orderCode)).toBeVisible();
    await page.getByRole("button", { name: "Start Preparing" }).first().click();

    // 5. Customer tracker reflects PREPARING
    await page.goto(orderUrl);
    await expect(page.getByText("PREPARING").first()).toBeVisible();
  });
});
