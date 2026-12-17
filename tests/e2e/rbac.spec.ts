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

test.describe("Admin RBAC Management (/admin/rbac)", () => {
  test.describe.configure({ mode: "serial" });

  test("manages groups, roles with grouped permissions, new users, search/filters, and updated table columns", async ({
    page,
  }) => {
    const suffix = Date.now().toString().slice(-6);
    const groupName = `QA Group ${suffix}`;
    const roleName = `QA Role ${suffix}`;
    const roleSlug = `qa-role-${suffix}`;
    const newUserName = `QA User ${suffix}`;
    const newUserEmail = `qa.user.${suffix}@kusinacentral.ph`;

    await signInDemo(page, "/admin/sign-in", "Use Admin", /\/admin\/staff$/);

    // Navigate to /admin/rbac via sidebar link
    await page.getByRole("link", { name: "Access Control" }).click();
    await expect(page).toHaveURL(/\/admin\/rbac$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Access Control (RBAC)" }),
    ).toBeVisible();

    // 1. Groups tab: create and delete custom group (with confirmation dialog)
    await page.getByRole("button", { name: "New Group" }).click();
    await page.getByLabel("Group Name").fill(groupName);
    await page.getByRole("button", { name: "Save Group" }).click();
    await expect(
      page.getByRole("cell", { name: groupName, exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: `Delete group ${groupName}` }).click();
    await page.getByRole("button", { name: "Confirm Delete" }).click();
    await expect(
      page.getByRole("cell", { name: groupName, exact: true }),
    ).not.toBeVisible();

    // 2. Roles tab: verify Accessible Pages header (no Groups header), create custom role, open grouped Perms modal, delete role
    await page.getByRole("tab", { name: /Roles/ }).click();
    await expect(page).toHaveURL(/tab=roles/);
    await expect(
      page.getByRole("columnheader", { name: "Accessible Pages", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("columnheader", { name: "Groups", exact: true }),
    ).toHaveCount(0);

    await page.getByRole("button", { name: "New Role" }).click();
    await page.getByLabel("Role Name").fill(roleName);
    await page.getByLabel("Slug").fill(roleSlug);
    await page.getByRole("button", { name: "Save Role" }).click();

    const roleRow = page.getByRole("row", { name: new RegExp(roleSlug) });
    await expect(roleRow).toBeVisible();
    await expect(roleRow.getByText(/\d+ pages?/i)).toBeVisible();

    // Open user-type grouped Perms modal (Customer -> Admin -> Staff) on the new role
    await page
      .getByRole("button", { name: `Assign permissions for ${roleName}` })
      .click();
    const permsDialog = page.getByRole("dialog");
    await expect(
      permsDialog.getByRole("heading", {
        name: `Assign Permissions: ${roleName}`,
      }),
    ).toBeVisible();
    await expect(
      permsDialog.getByRole("heading", { name: "Portal", exact: true }),
    ).toBeVisible();
    await expect(
      permsDialog.getByRole("heading", { name: "Admin", exact: true }),
    ).toBeVisible();
    await expect(
      permsDialog.getByRole("heading", { name: "Staff", exact: true }),
    ).toBeVisible();
    await expect(
      permsDialog.getByText("staff.orders.view", { exact: true }),
    ).toBeVisible();
    await expect(
      permsDialog.getByText(
        "View customer and POS orders, order details, and live status.",
      ),
    ).toBeVisible();
    await permsDialog.getByRole("button", { name: "Cancel" }).click();

    await page.getByRole("button", { name: `Delete role ${roleName}` }).click();
    await page.getByRole("button", { name: "Confirm Delete" }).click();
    await expect(
      page.getByRole("cell", { name: roleSlug, exact: true }),
    ).not.toBeVisible();

    // Attempt to delete system role "Administrator" -> must be rejected by policy
    await page
      .getByRole("button", { name: /Delete role Admin/i })
      .first()
      .click();
    await page.getByRole("button", { name: "Confirm Delete" }).click();
    await expect(
      page.getByText(/System role "admin" cannot be deleted/i),
    ).toBeVisible();

    // 3. Permissions tab: verify Description & Assigned Roles headers (no Status/Pages), test module filter
    await page.getByRole("tab", { name: /Permissions/ }).click();
    await expect(page).toHaveURL(/tab=permissions/);
    await expect(
      page.getByRole("columnheader", { name: "Description", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("columnheader", { name: "Assigned Roles", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("columnheader", { name: "Status", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("columnheader", { name: "Pages", exact: true }),
    ).toHaveCount(0);
    const moduleTrigger = page.getByRole("combobox", {
      name: "Filter by Module",
    });
    await expect(moduleTrigger).toContainText("All Modules");
    await moduleTrigger.click();
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.getByRole("option", { name: "admin", exact: true }).click();
    await expect(moduleTrigger).toContainText("admin");
    await expect(
      page.getByRole("cell", { name: "admin.rbac.view", exact: true }),
    ).toBeVisible();

    // 4. User Access tab: create a New User (auto-generated password) and search for them
    await page.getByRole("tab", { name: /User Access/ }).click();
    await expect(page).toHaveURL(/tab=users/);

    await page.getByRole("button", { name: "New User" }).click();
    await page.getByLabel("Full Name").fill(newUserName);
    await page.getByLabel("Email").fill(newUserEmail);
    await page.getByRole("button", { name: "Create User" }).click();

    // One-time temporary password dialog should appear
    await expect(
      page.getByRole("heading", { name: "Temporary Password Generated" }),
    ).toBeVisible();
    const tempPw = await page
      .getByLabel("Generated temporary password")
      .inputValue();
    expect(tempPw.length).toBeGreaterThanOrEqual(12);
    await page.getByRole("button", { name: "Done" }).click();

    // Search for the newly created user
    await page.getByLabel("Search users").fill(newUserEmail);
    await expect(
      page.getByRole("table").getByText(newUserEmail),
    ).toBeVisible();

    // 5. Pages tab: verify Access header (no Public header), search for /admin/rbac
    await page.getByRole("tab", { name: /Pages/ }).click();
    await expect(page).toHaveURL(/tab=pages/);
    await expect(
      page.getByRole("columnheader", { name: "Access", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("columnheader", { name: "Public", exact: true }),
    ).toHaveCount(0);
    await page.getByLabel("Search pages").fill("/admin/rbac");
    await expect(
      page.getByRole("cell", { name: "/admin/rbac", exact: true }),
    ).toBeVisible();
  });

  test("enforces page removal and action permission revocation for staff accounts", async ({
    browser,
  }) => {
    const adminContext = await browser.newContext();
    const managerContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    const managerPage = await managerContext.newPage();

    const toggleManagerPermission = async (
      permCode: string,
      shouldBeChecked: boolean,
    ) => {
      await adminPage.goto("/admin/rbac?tab=roles");
      await adminPage
        .getByRole("button", {
          name: "Assign permissions for Restaurant Manager",
        })
        .click();
      const dialog = adminPage.getByRole("dialog");
      await expect(
        dialog.getByRole("heading", {
          name: "Assign Permissions: Restaurant Manager",
        }),
      ).toBeVisible();
      const permLabel = dialog.locator("label", { hasText: permCode });
      const checkbox = permLabel.getByRole("checkbox");
      const isChecked = (await checkbox.getAttribute("aria-checked")) === "true";
      if (isChecked !== shouldBeChecked) {
        await checkbox.click();
      }
      await dialog.getByRole("button", { name: "Save Permissions" }).click();
      await expect(
        adminPage.getByText(/Permissions updated for "Restaurant Manager"/i),
      ).toBeVisible();
      await expect(dialog).not.toBeVisible();
    };

    try {
      // 1. Sign in Admin and Manager in separate contexts
      await signInDemo(
        adminPage,
        "/admin/sign-in",
        "Use Admin",
        /\/admin\/staff$/,
      );
      await signInDemo(
        managerPage,
        "/staff/sign-in",
        "Manager",
        /\/staff$/,
      );

      // Verify Manager initially sees Reports in sidebar
      const managerNav = managerPage.getByRole("navigation", {
        name: "Staff navigation",
      });
      await expect(
        managerNav.locator('a[href="/staff/reports"]'),
      ).toBeVisible();

      // 2. Admin revokes reports.view from Restaurant Manager
      await toggleManagerPermission("staff.reports.view", false);

      // Manager reloads /staff -> Reports link is gone and direct access is blocked
      await managerPage.reload();
      await expect(
        managerNav.locator('a[href="/staff/reports"]'),
      ).toHaveCount(0);
      await managerPage.goto("/staff/reports");
      await expect(managerPage).toHaveURL(/\/staff$/);

      // 3. Manager opens /staff/menu while still having menu.manage
      await managerPage.goto("/staff/menu");
      await expect(
        managerPage.getByRole("heading", { level: 1, name: "Menu & Catalog" }),
      ).toBeVisible();

      // Admin revokes menu.manage from Restaurant Manager while Manager is on /staff/menu
      await toggleManagerPermission("staff.menu.manage", false);

      // Manager clicks availability toggle -> must see permission-denied error toast
      const toggleBtn = managerPage
        .getByRole("button", { name: /Toggle availability for/i })
        .first();
      await expect(toggleBtn).toBeVisible();
      await toggleBtn.click();
      await expect(
        managerPage.getByText(
          /You do not have permission to perform this action/i,
        ),
      ).toBeVisible();
    } finally {
      // Restore Manager's original permissions so seeded state stays clean
      await toggleManagerPermission("staff.reports.view", true).catch(() => {});
      await toggleManagerPermission("staff.menu.manage", true).catch(() => {});
      await adminContext.close();
      await managerContext.close();
    }
  });

  test("Admin can filter /admin/rbac pages table by Access (Public / Protected)", async ({
    page,
  }) => {
    await signInDemo(page, "/admin/sign-in", "Use Admin", /\/admin\/staff$/);
    await page.goto("/admin/rbac?tab=pages");

    const accessFilter = page.getByRole("combobox", {
      name: "Filter by Access",
    });
    await expect(accessFilter).toBeVisible();
    await expect(accessFilter).toContainText("All Access");

    await accessFilter.click();
    const firstOption = page.getByRole("option").first();
    await expect(firstOption).toBeVisible();
    await page.getByRole("option", { name: "Protected" }).click();

    await expect(page).toHaveURL(/isPublic=false/);
    await expect(accessFilter).toContainText("Protected");
    await expect(
      page.locator("tbody tr").first().getByText("Protected"),
    ).toBeVisible();

    await accessFilter.click();
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.getByRole("option", { name: "Public" }).click();

    await expect(page).toHaveURL(/isPublic=true/);
    await expect(accessFilter).toContainText("Public");
  });
});
