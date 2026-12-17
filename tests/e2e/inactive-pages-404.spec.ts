import "dotenv/config";
import { expect, test } from "@playwright/test";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";

function createPrismaClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required for inactive-pages-404 E2E test.");
  }
  const adapter = new PrismaMariaDb(url);
  return new PrismaClient({ adapter });
}

test.describe("Inactive page 404 enforcement", () => {
  test.describe.configure({ mode: "serial" });

  const prisma = createPrismaClient();

  test.afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns 404 for inactive /menu and /sign-up while keeping / and /admin/sign-in accessible", async ({
    page,
  }) => {
    const toggledPaths = ["/menu", "/sign-up", "/", "/admin/sign-in"];

    try {
      await prisma.page.updateMany({
        where: { pathPattern: { in: toggledPaths } },
        data: { isActive: false },
      });

      await page.goto("/menu");
      await expect(
        page.getByRole("heading", { name: "Page not found" }),
      ).toBeVisible();

      const signUpResponse = await page.goto("/sign-up");
      expect(signUpResponse?.status()).toBe(404);
      await expect(
        page.getByRole("heading", { name: "Page not found" }),
      ).toBeVisible();

      const homeResponse = await page.goto("/");
      expect(homeResponse?.status()).toBe(200);
      await expect(
        page.getByRole("heading", { name: "Page not found" }),
      ).toHaveCount(0);

      const adminSignInResponse = await page.goto("/admin/sign-in");
      expect(adminSignInResponse?.status()).toBe(200);
      await expect(
        page.getByRole("heading", { name: "Page not found" }),
      ).toHaveCount(0);
    } finally {
      await prisma.page.updateMany({
        where: { pathPattern: { in: toggledPaths } },
        data: { isActive: true },
      });
    }
  });
});
