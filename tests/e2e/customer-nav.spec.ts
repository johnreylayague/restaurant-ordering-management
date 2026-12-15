import { expect, test } from "@playwright/test";

const ADMIN_EMAIL =
  process.env.SEED_ADMIN_EMAIL ?? "admin@kusinacentral.ph";
const ADMIN_PASSWORD =
  process.env.SEED_ADMIN_PASSWORD ?? "Admin1234!";

test.describe("Nested Customer Header Navigation", () => {
  test("supports parent/child dropdowns, mobile drawer, and blocks deleting a parent with children", async ({
    page,
  }) => {
    const suffix = Date.now().toString();
    const parentTitle = `Nav Parent ${suffix}`;
    const parentSlug = `nav-parent-${suffix}`;
    const childTitle = `Nav Child ${suffix}`;
    const childSlug = `nav-child-${suffix}`;

    await page.goto("/admin/sign-in");
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL(/\/admin\/(?!sign-in)/);

    await page.goto("/admin/pages/new");
    await page.getByLabel(/page title/i).fill(parentTitle);
    await page.getByLabel(/url slug/i).fill(parentSlug);
    await page.getByRole("combobox", { name: /status/i }).click();
    await page.getByRole("option", { name: /published/i }).first().click();
    await page.getByLabel(/^heading$/i).fill(parentTitle);
    await page.getByLabel(/^body$/i).fill("Parent page body content.");
    await page.getByRole("button", { name: /save page/i }).click();
    await expect(page).toHaveURL(/\/admin\/pages$/);

    await page.goto("/admin/pages/new");
    await page.getByLabel(/page title/i).fill(childTitle);
    await page.getByLabel(/url slug/i).fill(childSlug);
    await page.getByRole("combobox", { name: /status/i }).click();
    await page.getByRole("option", { name: /published/i }).first().click();
    await page
      .getByRole("group", { name: /parent pages/i })
      .getByText(parentTitle)
      .click();
    await page.getByLabel(/^heading$/i).fill(childTitle);
    await page.getByLabel(/^body$/i).fill("Child page body content.");
    await page.getByRole("button", { name: /save page/i }).click();
    await expect(page).toHaveURL(/\/admin\/pages$/);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const desktopNav = page.getByRole("navigation", {
      name: "Customer navigation",
    });
    await expect(desktopNav).toBeVisible();
    await expect(desktopNav.getByText("Customer Sign In")).toHaveCount(0);
    await expect(desktopNav.getByText("Order Details")).toHaveCount(0);

    const parentSubmenuBtn = desktopNav.getByRole("button", {
      name: `Show ${parentTitle} submenu`,
    });
    await expect(parentSubmenuBtn).toBeVisible();
    await parentSubmenuBtn.click();
    await expect(page.getByRole("menuitem", { name: childTitle })).toBeVisible();
    await page.getByRole("menuitem", { name: childTitle }).click();
    await expect(page).toHaveURL(new RegExp(`/${childSlug}$`));
    await expect(
      page.getByRole("heading", { name: childTitle }),
    ).toBeVisible();

    await desktopNav.getByRole("link", { name: parentTitle }).click();
    await expect(page).toHaveURL(new RegExp(`/${parentSlug}$`));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const mobileNav = page.getByRole("navigation", {
      name: "Mobile customer navigation",
    });
    await expect(mobileNav).toBeVisible();
    await mobileNav
      .getByRole("button", { name: `Toggle ${parentTitle} submenu` })
      .click();
    await expect(
      mobileNav.getByRole("link", { name: childTitle }),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/admin/pages?q=${encodeURIComponent(parentTitle)}`);
    await page
      .getByRole("button", { name: `Delete ${parentTitle}` })
      .click();
    await page.getByRole("button", { name: /^delete page$/i }).click();
    await expect(
      page.getByText(/move or delete its child pages first/i),
    ).toBeVisible();

    await page.goto(`/admin/pages?q=${encodeURIComponent(childTitle)}`);
    await page
      .getByRole("button", { name: `Delete ${childTitle}` })
      .click();
    await page.getByRole("button", { name: /^delete page$/i }).click();
    await expect(page.getByRole("row", { name: childTitle })).toHaveCount(0);

    await page.goto(`/admin/pages?q=${encodeURIComponent(parentTitle)}`);
    await page
      .getByRole("button", { name: `Delete ${parentTitle}` })
      .click();
    await page.getByRole("button", { name: /^delete page$/i }).click();
    await expect(page.getByRole("row", { name: parentTitle })).toHaveCount(0);
  });
});
