import { test, expect } from "@playwright/test";

test("home page renders QR Table Ordering landing page", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "QR Table Ordering" })
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse Menu" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Admin Login" })).toBeVisible();
});
