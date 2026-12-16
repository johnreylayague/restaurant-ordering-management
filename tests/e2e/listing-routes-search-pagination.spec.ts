import { expect, test } from "@playwright/test";

interface ListingRouteSpec {
  path: string;
  heading: string;
  searchLabel: string;
  filterLabel?: string;
  emptySearchQuery: string;
}

const STAFF_LISTING_ROUTES: ListingRouteSpec[] = [
  {
    path: "/staff/delivery",
    heading: "Delivery Fulfillment",
    searchLabel: "Search delivery orders",
    filterLabel: "Status",
    emptySearchQuery: "ZZZ-NO-DELIVERY-99999",
  },
  {
    path: "/staff/tables",
    heading: "Tables & Dining Sessions",
    searchLabel: "Search tables",
    filterLabel: "Status",
    emptySearchQuery: "ZZZ-NO-TABLE-99999",
  },
  {
    path: "/staff/kds",
    heading: "Kitchen Display System (KDS)",
    searchLabel: "Search kitchen tickets",
    filterLabel: "Status",
    emptySearchQuery: "ZZZ-NO-TICKET-99999",
  },
  {
    path: "/staff/pos",
    heading: "Point of Sale (POS)",
    searchLabel: "Search POS products",
    filterLabel: "Category",
    emptySearchQuery: "zzz-no-pos-product-99999",
  },
];

const CUSTOMER_LISTING_ROUTES: ListingRouteSpec[] = [
  {
    path: "/menu",
    heading: "Our Menu",
    searchLabel: "Search menu dishes",
    filterLabel: "Category",
    emptySearchQuery: "zzz-no-dish-99999",
  },
  {
    path: "/customer/orders",
    heading: "My Orders",
    searchLabel: "Search my orders",
    filterLabel: "Status",
    emptySearchQuery: "ZZZ-NO-ORDER-99999",
  },
  {
    path: "/customer/profile",
    heading: "My Profile",
    searchLabel: "Search saved addresses",
    emptySearchQuery: "zzz-no-address-99999",
  },
];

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

async function verifyListingRoute(
  page: import("@playwright/test").Page,
  route: ListingRouteSpec,
) {
  await page.goto(`${route.path}?page=1&pageSize=2`);
  await expect(
    page.getByRole("heading", { level: 1, name: route.heading }),
  ).toBeVisible();

  // 1. Pagination summary should render cleanly
  const summary = page.getByText(/^(Showing \d+–\d+ of \d+|No )/);
  await expect(summary.first()).toBeVisible();

  // 2. Debounced search input should update URL automatically without pressing Enter
  const searchInput = page.getByRole("searchbox", {
    name: route.searchLabel,
  });
  await expect(searchInput).toBeVisible();
  await searchInput.fill(route.emptySearchQuery);
  await expect(page).toHaveURL(
    new RegExp(`q=${encodeURIComponent(route.emptySearchQuery)}`),
    { timeout: 5_000 },
  );

  // Clear button should reset search
  const clearBtn = page.getByRole("button", { name: "Clear", exact: true });
  await expect(clearBtn).toBeVisible();
  await clearBtn.click();
  await expect(page).not.toHaveURL(/q=/);
  await expect(searchInput).toHaveValue("");

  // 3. If route has a filter, verify human-readable label (never __ALL__) and selection
  if (route.filterLabel) {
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
      const chosenLabel = (await options.nth(1).innerText()).trim();
      await options.nth(1).click();
      await expect(page).toHaveURL(/\?.*=/, { timeout: 5_000 });
      await expect(filterTrigger).toContainText(chosenLabel);

      await page.getByRole("button", { name: "Clear", exact: true }).click();
      await expect(filterTrigger).not.toContainText("__ALL__");
    } else {
      await page.keyboard.press("Escape");
    }
  }

  // 4. Invalid pagination params should clamp safely without crashing
  await page.goto(`${route.path}?page=-1&pageSize=9999`);
  await expect(
    page.getByRole("heading", { level: 1, name: route.heading }),
  ).toBeVisible();
}

test.describe("Remaining Listing Routes Search, Filter & Pagination", () => {
  test("all 4 staff listing routes and all 3 customer listing routes work cleanly", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await signInAsAdmin(page);

    for (const route of [...STAFF_LISTING_ROUTES, ...CUSTOMER_LISTING_ROUTES]) {
      await verifyListingRoute(page, route);
    }

    // 5. Verify legacy duplicate search input is removed on /staff/pos
    await page.goto("/staff/pos");
    await expect(page.getByRole("searchbox")).toHaveCount(1);
    await expect(
      page.getByPlaceholder("Search menu items or categories..."),
    ).toHaveCount(0);

    // 6. Verify structured EmptyState + Clear filters link on /staff/tables
    await page.goto("/staff/tables?q=NONEXISTENT-TABLE-999");
    await expect(
      page.getByRole("heading", { level: 3, name: "No matching tables" }),
    ).toBeVisible();
    const clearLink = page.getByRole("link", { name: "Clear filters" });
    await expect(clearLink).toBeVisible();
    await clearLink.click();
    await expect(page).toHaveURL(/\/staff\/tables$/);

    expect(pageErrors).toEqual([]);
  });
});
