import { expect, test } from "@playwright/test";

test.describe("Auth redirects and ?next= preservation", () => {
  test("redirects unauthenticated users to matching portal sign-in with ?next=", async ({
    page,
  }) => {
    await page.goto("/admin/rbac?tab=roles");
    await expect(page).toHaveURL(
      /\/admin\/sign-in\?next=%2Fadmin%2Frbac%3Ftab%3Droles$/,
    );

    await page.goto("/staff/pos");
    await expect(page).toHaveURL(/\/staff\/sign-in\?next=%2Fstaff%2Fpos$/);

    await page.goto("/customer/profile");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fcustomer%2Fprofile$/);
  });

  test("returns admin to ?next= after sign-in and redirects away from sign-in when authenticated", async ({
    page,
  }) => {
    await page.goto("/admin/rbac");
    await expect(page).toHaveURL(/\/admin\/sign-in\?next=%2Fadmin%2Frbac$/);

    await page.getByLabel("Email").fill("admin@kusinacentral.ph");
    await page.getByLabel("Password").fill("Admin1234!");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/admin\/rbac$/);

    await page.goto("/admin/sign-in");
    await expect(page).toHaveURL(/\/choose-portal$/);
    await expect(
      page.getByRole("link", { name: /Admin Portal/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Staff Portal/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Customer Portal/i }),
    ).toBeVisible();

    await page.goto("/sign-in");
    await expect(page).toHaveURL(/\/choose-portal$/);

    await page.getByRole("link", { name: /Admin Portal/i }).click();
    await expect(page).toHaveURL(/\/admin(\/.*)?$/);
  });
});
