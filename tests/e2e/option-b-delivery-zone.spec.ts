import { expect, test } from "@playwright/test";

const ADMIN_EMAIL =
  process.env.SEED_ADMIN_EMAIL ?? "admin@kusinacentral.ph";
const ADMIN_PASSWORD =
  process.env.SEED_ADMIN_PASSWORD ?? "Admin1234!";
const TARGET_BASE_URL = "http://localhost:3000";

test.describe("Option B Restricted Delivery Zone", () => {
  test("verifies restricted locations, service area notice, map tiles, fullscreen, and zero console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto(`${TARGET_BASE_URL}/admin/sign-in`);
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL(/\/admin\/(?!sign-in)/);

    await page.goto(`${TARGET_BASE_URL}/customer/profile`);
    await expect(page).toHaveURL(/\/customer\/profile/);

    const provincesResponsePromise = page.waitForResponse((res) =>
      res.url().includes("/api/locations?type=provinces"),
    );

    const addAddressButton = page
      .getByRole("button", { name: /add address/i })
      .first();
    await expect(addAddressButton).toBeVisible();
    await addAddressButton.click();

    await expect(
      page.getByText(
        "We currently deliver to selected barangays in Cebu City, Mandaue, Lapu-Lapu, and Talisay.",
      ),
    ).toBeVisible();

    const provincesRes = await provincesResponsePromise;
    expect(provincesRes.status()).toBe(200);
    expect(provincesRes.headers()["cache-control"]).toBe("no-store");
    const provincesData = (await provincesRes.json()) as Array<{
      code: string;
      name: string;
    }>;
    expect(provincesData).toHaveLength(1);
    expect(provincesData[0].name).toBe("Cebu");

    const citiesResponsePromise = page.waitForResponse((res) =>
      res.url().includes("/api/locations?type=cities&provinceCode=072200000"),
    );

    const provinceCombobox = page.getByRole("combobox", { name: /province/i });
    await provinceCombobox.click();
    await page.getByRole("option", { name: /^Cebu$/i }).click();

    const citiesRes = await citiesResponsePromise;
    expect(citiesRes.status()).toBe(200);
    const citiesData = (await citiesRes.json()) as Array<{
      code: string;
      name: string;
    }>;
    expect(citiesData).toHaveLength(4);
    expect(citiesData.map((c) => c.name).sort()).toEqual([
      "City of Cebu",
      "City of Lapu-Lapu",
      "City of Mandaue",
      "City of Talisay",
    ]);

    const barangaysResponsePromise = page.waitForResponse((res) =>
      res.url().includes("/api/locations?type=barangays&cityCode=072217000"),
    );

    const cityCombobox = page.getByRole("combobox", { name: /city/i });
    await cityCombobox.click();
    await page.getByRole("option", { name: /^City of Cebu$/i }).click();

    const barangaysRes = await barangaysResponsePromise;
    expect(barangaysRes.status()).toBe(200);
    const barangaysData = (await barangaysRes.json()) as Array<{
      code: string;
      name: string;
    }>;
    expect(barangaysData).toHaveLength(10);

    const barangayCombobox = page.getByRole("combobox", { name: /barangay/i });
    await barangayCombobox.click();
    await page.getByRole("option", { name: /Lahug \(Pob\.\)/i }).click();

    const mapRegion = page.getByRole("region", {
      name: "Interactive delivery location map",
    });
    await expect(mapRegion).toBeVisible({ timeout: 15_000 });
    await expect(mapRegion).toHaveClass(/leaflet-container/);

    await page.waitForTimeout(2000);

    const checkTiles = async () => {
      const tileStats = await page.evaluate(() => {
        const tiles = Array.from(
          document.querySelectorAll(".leaflet-tile"),
        ) as HTMLImageElement[];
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
        expect(tile.width).toBeGreaterThan(0);
        expect(tile.height).toBeGreaterThan(0);
      }
      return tileStats;
    };

    await expect
      .poll(
        async () => {
          const tiles = await page.evaluate(() =>
            Array.from(document.querySelectorAll(".leaflet-tile")).map((t) => ({
              complete: (t as HTMLImageElement).complete,
              naturalWidth: (t as HTMLImageElement).naturalWidth,
            })),
          );
          return tiles.some((t) => t.complete && t.naturalWidth > 0);
        },
        { timeout: 15_000 },
      )
      .toBe(true);

    const normalTiles = await checkTiles();

    const fullscreenButton = page.getByRole("button", { name: /fullscreen/i });
    await expect(fullscreenButton).toBeVisible();
    await fullscreenButton.click();

    const doneButton = page.getByRole("button", { name: /^done$/i });
    await expect(doneButton).toBeVisible();
    await expect(mapRegion).toHaveClass(/leaflet-container/);

    await expect
      .poll(
        async () => {
          const tiles = await page.evaluate(() =>
            Array.from(document.querySelectorAll(".leaflet-tile")).map((t) => ({
              complete: (t as HTMLImageElement).complete,
              naturalWidth: (t as HTMLImageElement).naturalWidth,
            })),
          );
          return tiles.some((t) => t.complete && t.naturalWidth > 0);
        },
        { timeout: 15_000 },
      )
      .toBe(true);

    const fullscreenTiles = await checkTiles();

    await page.screenshot({
      path: "test-results/option-b-delivery-zone.png",
      fullPage: false,
    });

    await doneButton.click();
    await expect(fullscreenButton).toBeVisible();

    console.log("VERIFICATION_SUMMARY", JSON.stringify({
      provinces: provincesData,
      cities: citiesData.map((c) => c.name),
      barangayCount: barangaysData.length,
      barangays: barangaysData.map((b) => b.name),
      normalTileCount: normalTiles.length,
      fullscreenTileCount: fullscreenTiles.length,
      consoleErrors,
    }));

    expect(consoleErrors).toEqual([]);
  });
});
