import { expect, test } from "@playwright/test";

const EXPECTED_HEADINGS: Record<string, string> = {
  "/staff": "Operations Dashboard",
  "/staff/orders": "Order Management",
  "/staff/pos": "Point of Sale (POS)",
  "/staff/kds": "Kitchen Display System (KDS)",
  "/staff/menu": "Menu & Catalog",
  "/staff/inventory": "Inventory & Stock",
  "/staff/tables": "Tables & Dining Sessions",
  "/staff/delivery": "Delivery Fulfillment",
  "/staff/customers": "Customers",
  "/staff/reports": "Reports & Analytics",
  "/staff/settings": "Restaurant Settings",
};

async function verifyAllVisibleSidebarLinks(
  page: import("@playwright/test").Page,
  expectedHrefs: string[],
) {
  const nav = page.getByRole("navigation", { name: "Staff navigation" });
  await expect(nav).toBeVisible();

  const links = nav.getByRole("link");
  await expect(links).toHaveCount(expectedHrefs.length);

  for (const href of expectedHrefs) {
    const link = nav.locator(`a[href="${href}"]`);
    await expect(link).toBeVisible();
    await link.click();

    await expect(page).toHaveURL(new RegExp(`${href.replace(/\//g, "\\/")}$`));
    await expect(link).toHaveAttribute("aria-current", "page");

    const expectedHeading = EXPECTED_HEADINGS[href];
    if (expectedHeading) {
      await expect(
        page.getByRole("heading", { level: 1, name: expectedHeading }),
      ).toBeVisible();
    }
  }
}

async function signInWithDemo(
  page: import("@playwright/test").Page,
  signInPath: string,
  demoButtonLabel: string,
  expectedUrl: RegExp,
) {
  await page.goto(signInPath);
  await page.getByRole("button", { name: demoButtonLabel }).click();
  await page.getByRole("button", { name: "Sign in" }).click();

  const rateLimitAlert = page.getByRole("alert").filter({
    hasText: /Too many requests/i,
  });

  // If Better Auth's 3-req/10s sign-in rate limit triggers during rapid E2E runs,
  // wait for the window to reset and retry once.
  const hitRateLimit = await rateLimitAlert
    .waitFor({ state: "visible", timeout: 1500 })
    .then(() => true)
    .catch(() => false);

  if (hitRateLimit) {
    await page.waitForTimeout(10_500);
    await page.getByRole("button", { name: "Sign in" }).click();
  }

  await expect(page).toHaveURL(expectedUrl);
}

test.describe("Staff Sidebar Navigation", () => {
  test.describe.configure({ mode: "serial" });

  test("Admin sees and can navigate to all 11 staff sidebar pages", async ({
    page,
  }) => {
    await signInWithDemo(page, "/admin/sign-in", "Use Admin", /\/admin\/staff$/);

    await page.goto("/staff");
    await verifyAllVisibleSidebarLinks(page, [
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
    ]);
  });

  test("Manager sees permitted sidebar links (without Settings) and each navigates to its own page", async ({
    page,
  }) => {
    await signInWithDemo(page, "/staff/sign-in", "Manager", /\/staff$/);

    await verifyAllVisibleSidebarLinks(page, [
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
    ]);

    const nav = page.getByRole("navigation", { name: "Staff navigation" });
    await expect(nav.locator('a[href="/staff/settings"]')).toHaveCount(0);
  });

  test("Cashier sees only permitted sidebar links and each navigates to its own page", async ({
    page,
  }) => {
    await signInWithDemo(page, "/staff/sign-in", "Cashier", /\/staff\/pos$/);

    await verifyAllVisibleSidebarLinks(page, [
      "/staff",
      "/staff/orders",
      "/staff/pos",
      "/staff/tables",
      "/staff/customers",
    ]);
  });

  test("Kitchen staff sees only Kitchen Display and stays on /staff/kds", async ({
    page,
  }) => {
    await signInWithDemo(page, "/staff/sign-in", "Kitchen", /\/staff\/kds$/);

    await verifyAllVisibleSidebarLinks(page, ["/staff/kds"]);
  });

  test("Rider sees only Delivery and stays on /staff/delivery", async ({
    page,
  }) => {
    await signInWithDemo(page, "/staff/sign-in", "Rider", /\/staff\/delivery$/);

    await verifyAllVisibleSidebarLinks(page, ["/staff/delivery"]);
  });
});
