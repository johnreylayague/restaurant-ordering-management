import { expect, test, type Page } from "@playwright/test";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@kusinacentral.ph";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Admin1234!";

async function signInAsAdmin(page: Page) {
  await page.goto("/admin/sign-in");
  await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
  await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/\/(?:admin|staff)\/(?!sign-in)/);
}

test.describe("Staff RHF Forms", () => {
  test.describe.configure({ mode: "serial" });

  let storageState: Awaited<
    ReturnType<import("@playwright/test").BrowserContext["storageState"]>
  >;

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await signInAsAdmin(page);
    storageState = await context.storageState();
    await context.close();
  });

  test.beforeEach(async ({ context }) => {
    await context.addCookies(storageState.cookies);
  });

  test("tables: validates required input, creates, edits, and deletes a table", async ({
    page,
  }) => {
    const suffix = Date.now().toString(36).slice(-6).toUpperCase();
    const tableNum = `E2E-${suffix}`;
    const updatedTableNum = `E2U-${suffix}`;

    await page.goto("/staff/tables");
    await expect(page.getByText("Add Dining Table")).toBeVisible();

    await page.getByRole("button", { name: /add table/i }).click();
    await expect(page.getByText("Table number is required")).toBeVisible();

    await page.getByLabel(/table number/i).fill(tableNum);
    await page.getByLabel(/capacity/i).fill("4");
    await page.getByLabel(/zone/i).fill("Patio");
    await page.getByRole("button", { name: /add table/i }).click();
    await expect(page.getByText(`Table ${tableNum} created`)).toBeVisible();

    const heading = page.getByText(`Table ${tableNum}`, { exact: true });
    await expect(heading).toBeVisible();

    const card = heading.locator("xpath=ancestor::div[@data-slot='card'][1]");
    await card.getByRole("button", { name: /^edit$/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/table number/i).fill(updatedTableNum);
    await dialog.getByRole("button", { name: /save changes|update table/i }).click();
    await expect(page.getByText("Dining table updated")).toBeVisible();

    const updatedHeading = page.getByText(`Table ${updatedTableNum}`, {
      exact: true,
    });
    await expect(updatedHeading).toBeVisible();
    const updatedCard = updatedHeading.locator(
      "xpath=ancestor::div[@data-slot='card'][1]",
    );
    await updatedCard.getByRole("button", { name: /^delete$/i }).click();

    const deleteDialog = page.getByRole("dialog");
    await expect(deleteDialog).toBeVisible();
    await deleteDialog.getByRole("button", { name: /delete/i }).click();
    await expect(page.getByText("Dining table deleted")).toBeVisible();
  });

  test("settings: validates tax rate bounds and saves valid settings", async ({
    page,
  }) => {
    await page.goto("/staff/settings");
    await expect(page.getByText("Operational Settings")).toBeVisible();

    const taxInput = page.getByLabel(/tax rate/i);
    await expect(taxInput).not.toHaveValue("");
    const originalTax = await taxInput.inputValue();

    await taxInput.fill("60");
    await page.getByRole("button", { name: /save settings/i }).click();
    await expect(
      page.getByText("Tax rate must be at most 50%."),
    ).toBeVisible();

    await taxInput.fill(originalTax);
    await page.getByRole("button", { name: /save settings/i }).click();
    await expect(page.getByText("Settings updated")).toBeVisible();
  });

  test("inventory: validates required fields, creates, and deletes an ingredient", async ({
    page,
  }) => {
    const suffix = Date.now().toString(36).slice(-6).toUpperCase();
    const name = `E2E Ingredient ${suffix}`;
    const sku = `E2E-SKU-${suffix}`;

    await page.goto("/staff/inventory");
    await expect(page.getByText("Add Ingredient").first()).toBeVisible();

    await page.getByRole("button", { name: /add ingredient/i }).click();
    await expect(
      page.getByText("Name must be at least 2 characters"),
    ).toBeVisible();
    await expect(page.getByText("SKU is required")).toBeVisible();

    await page.getByLabel(/^name/i).fill(name);
    await page.getByLabel(/^sku/i).fill(sku);
    await page.getByRole("button", { name: /add ingredient/i }).click();

    await expect(page.getByText(name)).toBeVisible();

    const row = page.getByRole("row", { name: new RegExp(name) });
    await row.getByRole("button", { name: /delete/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /delete/i }).click();
    await expect(page.getByText(name)).toHaveCount(0);
  });

  test("menu: loads cleanly for authenticated staff", async ({ page }) => {
    await page.goto("/staff/menu");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("tablist")).toBeVisible();
  });

  test("pos: loads cleanly for authenticated staff", async ({ page }) => {
    await page.goto("/staff/pos");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
