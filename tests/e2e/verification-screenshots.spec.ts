import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const SCREENSHOT_DIR = path.join(
  process.cwd(),
  "test-results",
  "verification-screenshots",
);

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@kusinacentral.ph";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Admin1234!";

test.describe.configure({ mode: "serial" });
test.use({ video: "on" });

test.describe("Verification screenshots for updated pages", () => {
  let sharedPage: Page;

  test.beforeAll(async ({ browser }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    sharedPage = await context.newPage();

    await sharedPage.goto("/admin/sign-in");
    await sharedPage.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await sharedPage.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await sharedPage.getByRole("button", { name: /sign in/i }).click();
    await sharedPage.waitForURL(/\/admin\/(?!sign-in)/);
  });

  test.afterAll(async () => {
    await sharedPage.context().close();
  });

  const snap = async (filename: string) => {
    await sharedPage.screenshot({
      path: path.join(SCREENSHOT_DIR, filename),
      fullPage: true,
    });
  };

  test("1. / (customer header nav)", async () => {
    await sharedPage.goto("/");
    await expect(
      sharedPage.getByRole("navigation", { name: "Customer navigation" }),
    ).toBeVisible();
    await snap("01-home.png");
  });

  test("2. /admin/pages (CMS page form)", async () => {
    await sharedPage.goto("/admin/pages");
    await expect(
      sharedPage.getByRole("heading", { name: "CMS Pages", exact: true }),
    ).toBeVisible();
    await snap("02-admin-pages.png");
  });

  test("3. /staff/tables (tables list & modal)", async () => {
    await sharedPage.goto("/staff/tables");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    await snap("03-staff-tables.png");
    const addBtn = sharedPage.getByRole("button", { name: /add table/i });
    if (await addBtn.isVisible().catch(() => false)) {
      await addBtn.click();
      await sharedPage.waitForTimeout(300);
      await snap("03-staff-tables-add.png");
    }
  });

  test("4. /staff/settings (settings form)", async () => {
    await sharedPage.goto("/staff/settings");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    await snap("04-staff-settings.png");
  });

  test("5. /staff/inventory (inventory create/edit)", async () => {
    await sharedPage.goto("/staff/inventory");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    await snap("05-staff-inventory.png");
  });

  test("6. /staff/menu (admin menu tabs)", async () => {
    await sharedPage.goto("/staff/menu");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    await snap("06-staff-menu.png");
  });

  test("7. /menu (customer menu)", async () => {
    await sharedPage.goto("/menu");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    await snap("07-customer-menu.png");
  });

  test("8. /staff/pos (POS workspace)", async () => {
    await sharedPage.goto("/staff/pos");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    await snap("08-staff-pos.png");
  });

  test("9. /customer/profile (profile & addresses)", async () => {
    await sharedPage.goto("/customer/profile");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    await snap("09-customer-profile.png");
  });

  test("10. /admin/rbac (user access tab)", async () => {
    await sharedPage.goto("/admin/rbac");
    await expect(sharedPage.getByRole("heading").first()).toBeVisible();
    const userAccessTab = sharedPage.getByRole("tab", {
      name: /user access/i,
    });
    if (await userAccessTab.isVisible().catch(() => false)) {
      await userAccessTab.click();
    }
    await snap("10-admin-rbac-user-access.png");
  });
});
