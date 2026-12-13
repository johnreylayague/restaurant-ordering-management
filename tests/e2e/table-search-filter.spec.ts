import { expect, test } from "@playwright/test";

const TABLE_ROUTES = [
  {
    path: "/admin/staff",
    heading: "Staff & RBAC",
    searchLabel: "Search staff members",
    filterLabel: "Role",
    emptySearchQuery: "zzz-nonexistent-staff-99999",
  },
  {
    path: "/staff",
    heading: "Operations Dashboard",
    searchLabel: "Search recent orders",
    filterLabel: "Status",
    emptySearchQuery: "ZZZ-NO-ORDER-99999",
  },
  {
    path: "/staff/orders",
    heading: "Order Management",
    searchLabel: "Search orders",
    filterLabel: "Status",
    emptySearchQuery: "ZZZ-NO-ORDER-99999",
  },
  {
    path: "/staff/menu",
    heading: "Menu & Catalog",
    searchLabel: "Search menu products",
    filterLabel: "Availability",
    emptySearchQuery: "zzz-nonexistent-dish-99999",
  },
  {
    path: "/staff/inventory",
    heading: "Inventory & Stock",
    searchLabel: "Search inventory items",
    filterLabel: "Unit",
    emptySearchQuery: "zzz-nonexistent-sku-99999",
  },
  {
    path: "/staff/customers",
    heading: "Customers",
    searchLabel: "Search customers",
    filterLabel: "Order Activity",
    emptySearchQuery: "zzz-nonexistent-customer-99999",
  },
  {
    path: "/staff/reports",
    heading: "Reports & Analytics",
    searchLabel: "Search payment breakdown",
    filterLabel: "Status",
    emptySearchQuery: "zzz-nonexistent-payment-99999",
  },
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

test.describe("Table Routes Search & Filter", () => {
  test("all 7 table routes have debounced search input, applicable filters, and clear button", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await signInAsAdmin(page);

    for (const route of TABLE_ROUTES) {
      await page.goto(route.path);
      await expect(
        page.getByRole("heading", { level: 1, name: route.heading }),
      ).toBeVisible();

      // 1. Verify search input is present and debounced (updates URL after user stops typing)
      const searchInput = page.getByRole("searchbox", {
        name: route.searchLabel,
      });
      await expect(searchInput).toBeVisible();

      await searchInput.fill(route.emptySearchQuery);
      // Should automatically update URL with ?q=... after debounce without pressing Enter
      await expect(page).toHaveURL(
        new RegExp(`q=${encodeURIComponent(route.emptySearchQuery)}`),
        { timeout: 5_000 },
      );

      // Clear button should appear and reset search
      const clearBtn = page.getByRole("button", { name: "Clear", exact: true });
      await expect(clearBtn).toBeVisible();
      await clearBtn.click();
      await expect(page).not.toHaveURL(/q=/);
      await expect(searchInput).toHaveValue("");

      // 2. Verify applicable filter select is present, shows human-readable label (never __ALL__), and is functional
      const filterTrigger = page.getByRole("combobox", {
        name: `Filter by ${route.filterLabel}`,
      });
      await expect(filterTrigger).toBeVisible();
      await expect(filterTrigger).not.toContainText("__ALL__");
      await filterTrigger.click();

      const options = page.getByRole("option");
      await expect(options.first()).toBeVisible();
      const optionCount = await options.count();
      expect(optionCount).toBeGreaterThanOrEqual(1);

      if (optionCount > 1) {
        // Select the second option (first non-"All" option) and verify trigger shows its label
        const chosenLabel = (await options.nth(1).innerText()).trim();
        await options.nth(1).click();
        await expect(page).toHaveURL(/\?.*=/, { timeout: 5_000 });
        await expect(filterTrigger).toContainText(chosenLabel);

        // Reset via Clear button
        await page.getByRole("button", { name: "Clear", exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`${route.path}$`));
        await expect(filterTrigger).not.toContainText("__ALL__");
      } else {
        // Close dropdown if no dynamic options exist yet
        await page.keyboard.press("Escape");
      }
    }

    expect(pageErrors).toEqual([]);
  });
});
