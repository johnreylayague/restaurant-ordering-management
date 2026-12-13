import { expect, test } from "@playwright/test";

const PAGINATED_ROUTES = [
  { path: "/admin/staff", heading: "Staff & RBAC" },
  { path: "/staff", heading: "Operations Dashboard" },
  { path: "/staff/orders", heading: "Order Management" },
  { path: "/staff/menu", heading: "Menu & Catalog" },
  { path: "/staff/inventory", heading: "Inventory & Stock" },
  { path: "/staff/tables", heading: "Tables & Dining Sessions" },
  { path: "/staff/customers", heading: "Customers" },
  { path: "/staff/reports", heading: "Reports & Analytics" },
] as const;

async function signInAsAdmin(page: import("@playwright/test").Page) {
  await page.goto("/admin/sign-in");
  await page.getByRole("button", { name: "Admin" }).click();
  await page.getByRole("button", { name: "Sign in" }).click();

  const rateLimitAlert = page.getByRole("alert").filter({
    hasText: /Too many requests/i,
  });

  const hitRateLimit = await rateLimitAlert
    .waitFor({ state: "visible", timeout: 2_500 })
    .then(() => true)
    .catch(() => false);

  if (hitRateLimit) {
    await page.waitForTimeout(10_500);
    await page.getByRole("button", { name: "Sign in" }).click();
  }

  await expect(page).toHaveURL(/\/admin(\/staff)?$/);
}

test.describe("Table Routes Pagination", () => {
  test("all 8 table routes render pagination controls, navigate pages, and handle invalid params", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await signInAsAdmin(page);

    for (const route of PAGINATED_ROUTES) {
      // 1. Load with small pageSize to exercise multi-page navigation when data exists
      await page.goto(`${route.path}?page=1&pageSize=2`);
      await expect(
        page.getByRole("heading", { level: 1, name: route.heading }),
      ).toBeVisible();

      // Summary text from PaginationControls should be visible when table has data or empty
      const summary = page.getByText(/^(Showing \d+–\d+ of \d+|No )/);
      await expect(summary.first()).toBeVisible();

      // If there are multiple pages, verify Next -> page=2 -> Previous navigation
      const paginationNav = page.getByRole("navigation", {
        name: "pagination",
      });
      if (await paginationNav.isVisible()) {
        const nextLink = paginationNav.getByRole("link", {
          name: "Go to next page",
        });
        if ((await nextLink.count()) > 0) {
          // Verify client-side navigation (no full document reload)
          await page.evaluate(() => {
            (window as unknown as Record<string, boolean>).__paginationClientNavMarker = true;
          });

          await nextLink.click();
          await expect(page).toHaveURL(
            new RegExp(`${route.path.replace(/\//g, "\\/")}\\?.*page=2`),
          );
          await expect(page).toHaveURL(/pageSize=2/);
          const preservedAfterNext = await page.evaluate(
            () => (window as unknown as Record<string, boolean>).__paginationClientNavMarker === true,
          );
          expect(preservedAfterNext).toBe(true);

          const prevLink = page
            .getByRole("navigation", { name: "pagination" })
            .getByRole("link", { name: "Go to previous page" });
          await expect(prevLink).toBeVisible();
          await prevLink.click();
          await expect(page).not.toHaveURL(/page=2/);
          const preservedAfterPrev = await page.evaluate(
            () => (window as unknown as Record<string, boolean>).__paginationClientNavMarker === true,
          );
          expect(preservedAfterPrev).toBe(true);
        }
      }

      // 2. Invalid query params should clamp/fallback safely without crashing
      await page.goto(`${route.path}?page=-1&pageSize=9999`);
      await expect(
        page.getByRole("heading", { level: 1, name: route.heading }),
      ).toBeVisible();
    }

    expect(pageErrors).toEqual([]);
  });
});
