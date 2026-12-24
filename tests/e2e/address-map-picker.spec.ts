import { expect, test } from "@playwright/test";

const ADMIN_EMAIL =
  process.env.SEED_ADMIN_EMAIL ?? "admin@kusinacentral.ph";
const ADMIN_PASSWORD =
  process.env.SEED_ADMIN_PASSWORD ?? "Admin1234!";

test.describe("Address Map Picker", () => {
  test("supports fullscreen toggle, Escape to exit, pin placement, and clearing pin on /customer/profile", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto("/admin/sign-in");
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL(/\/admin\/(?!sign-in)/);

    await page.goto("/customer/profile");
    await expect(page).toHaveURL(/\/customer\/profile/);

    const addAddressButton = page
      .getByRole("button", { name: /add address/i })
      .first();
    await expect(addAddressButton).toBeVisible();
    await addAddressButton.click();

    const mapRegion = page.getByRole("region", {
      name: "Interactive delivery location map",
    });
    await expect(mapRegion).toBeVisible({ timeout: 15_000 });

    const normalBox = await mapRegion.boundingBox();
    expect(normalBox).not.toBeNull();
    expect(normalBox!.height).toBeLessThan(700);

    const fullscreenButton = page.getByRole("button", { name: /fullscreen/i });
    await expect(fullscreenButton).toBeVisible();
    await fullscreenButton.click();

    const doneButton = page.getByRole("button", { name: /^done$/i });
    await expect(doneButton).toBeVisible();

    const fullscreenBox = await mapRegion.boundingBox();
    expect(fullscreenBox).not.toBeNull();
    expect(fullscreenBox!.width).toBeGreaterThan(1200);
    expect(fullscreenBox!.height).toBeGreaterThan(600);

    await expect(mapRegion).toHaveClass(/leaflet-container/);
    const tileStats = await page.evaluate(() => {
      const tiles = Array.from(document.querySelectorAll(".leaflet-tile")) as HTMLImageElement[];
      return tiles.map((tile) => {
        const rect = tile.getBoundingClientRect();
        return {
          complete: tile.complete,
          naturalWidth: tile.naturalWidth,
          width: rect.width,
          height: rect.height,
        };
      });
    });
    expect(tileStats.length).toBeGreaterThan(0);
    for (const tile of tileStats) {
      expect(tile.complete).toBe(true);
      expect(tile.naturalWidth).toBeGreaterThan(0);
      expect(tile.width).toBeGreaterThan(0);
      expect(tile.height).toBeGreaterThan(0);
    }

    await doneButton.click();
    await expect(fullscreenButton).toBeVisible();
    await expect(mapRegion).toHaveClass(/leaflet-container/);

    const collapsedBox = await mapRegion.boundingBox();
    expect(collapsedBox).not.toBeNull();
    expect(collapsedBox!.height).toBeLessThan(700);

    await fullscreenButton.click();
    await expect(doneButton).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(fullscreenButton).toBeVisible();

    await expect(page.getByText("No pin selected yet.")).toBeVisible();
    await mapRegion.scrollIntoViewIfNeeded();
    await mapRegion.click();

    await expect(page.getByText(/Selected pin:/i)).toBeVisible();
    const clearPinButton = page.getByRole("button", { name: /clear pin/i });
    await expect(clearPinButton).toBeVisible();
    await clearPinButton.click();

    await expect(page.getByText("No pin selected yet.")).toBeVisible();
    await expect(clearPinButton).toHaveCount(0);

    const nonTileErrors = consoleErrors.filter(
      (text) => !text.includes("tile.openstreetmap.org"),
    );
    expect(nonTileErrors).toEqual([]);
  });
});
