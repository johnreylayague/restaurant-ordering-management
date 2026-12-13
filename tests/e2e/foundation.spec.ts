import { expect, test } from "@playwright/test";

test.describe("Milestone 1 & 2 — Foundation & Access Control", () => {
  test("health endpoint responds with ok status and PHP currency", async ({
    request,
  }) => {
    const response = await request.get("/api/health");
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.status).toBe("ok");
    expect(data.currency).toBe("PHP");
  });

  test("customer homepage renders with accessible landmarks and navigation", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Freshly cooked Filipino favorites/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Customer navigation" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  });

  test("protected admin, menu, POS, and KDS routes redirect unauthenticated users to sign-in", async ({
    page,
  }) => {
    for (const protectedPath of [
      "/admin/staff",
      "/staff",
      "/staff/menu",
      "/staff/pos",
      "/staff/kds",
    ]) {
      await page.goto(protectedPath);
      await expect(page).toHaveURL(/\/sign-in$/);
    }
  });
});
