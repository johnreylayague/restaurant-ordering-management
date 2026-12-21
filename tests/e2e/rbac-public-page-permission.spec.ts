import { expect, test, type Page } from "@playwright/test";

async function signInDemo(
  page: Page,
  signInPath: string,
  demoButtonLabel: string,
  expectedUrl: RegExp,
) {
  await page.goto(signInPath);
  for (let attempt = 0; attempt < 4; attempt++) {
    await page.getByRole("button", { name: demoButtonLabel }).click();
    await page.getByRole("button", { name: "Sign in" }).click();
    const navigated = await page
      .waitForURL(expectedUrl, { timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (navigated) break;
    await page.waitForTimeout(3500);
  }
  await expect(page).toHaveURL(expectedUrl);
}

test.describe("RBAC Public Page and Required Permission two-way sync", () => {
  test("unchecks Public when selecting a Required Permission and clears Required Permission when checking Public", async ({
    page,
  }) => {
    await signInDemo(page, "/admin/sign-in", "Use Admin", /\/admin\/staff$/);

    await page.goto("/admin/rbac?tab=pages");
    const accessFilter = page.getByRole("combobox", {
      name: "Filter by Access",
    });
    await expect(accessFilter).toBeVisible();
    await accessFilter.click();
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.getByRole("option", { name: "Public" }).click();
    await expect(page).toHaveURL(/isPublic=true/);

    const searchInput = page.getByRole("searchbox", { name: "Search pages" });
    await searchInput.fill("/menu");
    await expect(page).toHaveURL(/q=%2Fmenu/);

    const targetRow = page
      .locator("tbody tr", { hasText: "/menu" })
      .first();
    await expect(targetRow).toBeVisible();
    await targetRow.getByRole("button", { name: "Edit" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const permSelect = dialog.getByLabel("Required Permission");
    const publicCheckbox = dialog.getByRole("checkbox", { name: "Public" });

    await expect(publicCheckbox).toBeChecked();
    await expect(permSelect).toContainText("None (Public / Authenticated)");

    await permSelect.click();
    await expect(page.getByRole("option").first()).toBeVisible();
    const firstRealOption = page
      .getByRole("option")
      .filter({ hasNotText: "None (Public / Authenticated)" })
      .first();
    const selectedPermissionLabel = (await firstRealOption.innerText())
      .split("—")[0]
      .trim();
    await firstRealOption.click();

    await expect(permSelect).toContainText(selectedPermissionLabel);
    await expect(publicCheckbox).not.toBeChecked();

    await publicCheckbox.click();
    await expect(publicCheckbox).toBeChecked();
    await expect(permSelect).toContainText("None (Public / Authenticated)");

    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
  });
});
