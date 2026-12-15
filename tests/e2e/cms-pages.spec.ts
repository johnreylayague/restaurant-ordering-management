import { expect, test } from "@playwright/test";

test.describe("Admin CMS Pages & Customer Public Pages", () => {
  test("admin can create draft, publish with SEO & header link, and delete a CMS page", async ({
    page,
  }) => {
    const uniqueSuffix = Date.now().toString(36);
    const slug = `about-e2e-${uniqueSuffix}`;
    const title = `About E2E ${uniqueSuffix}`;
    const heading = `About Our Kitchen ${uniqueSuffix}`;
    const body = "Fresh Filipino dishes.\n\nCooked daily with love.";
    const metaTitle = `About E2E SEO ${uniqueSuffix}`;
    const metaDescription = `SEO description for ${uniqueSuffix}`;

    await page.goto("/admin/sign-in");
    await page.getByLabel(/email/i).fill("admin@kusinacentral.ph");
    await page.getByLabel(/password/i).fill("Admin1234!");
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL(/\/admin\/(?!sign-in)/);

    await page.goto("/admin/pages");
    await expect(
      page.getByRole("heading", { name: "CMS Pages", exact: true }),
    ).toBeVisible();

    await page.getByRole("link", { name: /new page/i }).click();
    await page.waitForURL("/admin/pages/new");

    await page.getByLabel(/page title/i).fill(title);
    await page.getByLabel(/url slug/i).fill(slug);
    await page.getByLabel(/^heading/i).fill(heading);
    await page.getByLabel(/^body/i).fill(body);
    await page.getByLabel(/meta title/i).fill(metaTitle);
    await page.getByLabel(/meta description/i).fill(metaDescription);

    await page.getByRole("button", { name: /save page/i }).click();
    await page.waitForURL("/admin/pages");
    await expect(page.getByText(title)).toBeVisible();

    await page.goto(`/${slug}`);
    await expect(
      page.getByRole("heading", { name: /page not found/i }),
    ).toBeVisible();

    await page.goto("/admin/pages");
    await page.getByRole("link", { name: `Edit ${title}` }).click();
    await page.waitForURL(/\/admin\/pages\/.+/);

    await page
      .getByRole("combobox", { name: /page publication status/i })
      .click();
    await page.getByRole("option", { name: /published/i }).click();
    await page.getByRole("button", { name: /save page/i }).click();
    await page.waitForURL("/admin/pages");

    const liveResponse = await page.goto(`/${slug}`);
    expect(liveResponse?.status()).toBe(200);
    await expect(page).toHaveTitle(new RegExp(metaTitle));
    const metaDescContent = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(metaDescContent).toBe(metaDescription);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(page.getByText("Cooked daily with love.")).toBeVisible();
    await expect(
      page
        .getByRole("navigation", { name: "Customer navigation" })
        .getByRole("link", { name: title }),
    ).toBeVisible();

    await page.goto("/admin/pages");
    await page.getByRole("button", { name: `Delete ${title}` }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /delete page/i })
      .click();
    await expect(page.getByText(title)).toHaveCount(0);

    await page.goto(`/${slug}`);
    await expect(
      page.getByRole("heading", { name: /page not found/i }),
    ).toBeVisible();
  });
});
