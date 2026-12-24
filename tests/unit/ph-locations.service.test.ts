import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/locations/route";
import {
  listPhBarangaysByCity,
  listPhCitiesByProvince,
  listPhProvinces,
} from "@/features/customers/services/ph-locations.service";

const NCR_CODE = "130000000";

describe("ph-locations.service", () => {
  describe("listPhProvinces", () => {
    it("returns a non-empty list sorted alphabetically by name", () => {
      const provinces = listPhProvinces();
      expect(provinces.length).toBeGreaterThan(0);

      const sorted = [...provinces].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      expect(provinces).toEqual(sorted);
    });

    it("returns only Cebu with a unique non-empty code", () => {
      const provinces = listPhProvinces();
      expect(provinces).toEqual([{ code: "072200000", name: "Cebu" }]);
    });
  });

  describe("listPhCitiesByProvince", () => {
    it("filters out provinces outside the Cebu service area", () => {
      expect(listPhCitiesByProvince(NCR_CODE)).toEqual([]);
    });

    it("returns Cebu cities including Cebu City when given Cebu province code", () => {
      const cebu = listPhProvinces().find((p) => p.name === "Cebu");
      expect(cebu).toBeDefined();

      const cities = listPhCitiesByProvince(cebu!.code);
      expect(cities.length).toBeGreaterThan(0);

      for (const city of cities) {
        expect(city.provinceCode).toBe(cebu!.code);
      }

      expect(cities.some((c) => c.name === "City of Cebu")).toBe(true);
    });

    it("trims whitespace around provinceCode", () => {
      const direct = listPhCitiesByProvince(NCR_CODE);
      const padded = listPhCitiesByProvince(`  ${NCR_CODE}  `);
      expect(padded).toEqual(direct);
    });

    it("returns an empty array for empty, whitespace, or invalid province codes", () => {
      expect(listPhCitiesByProvince("")).toEqual([]);
      expect(listPhCitiesByProvince("   ")).toEqual([]);
      expect(listPhCitiesByProvince("999999999")).toEqual([]);
    });
  });

  describe("listPhBarangaysByCity", () => {
    it("returns barangays for Cebu City matching cityCode or municipalityCode", () => {
      const cebu = listPhProvinces().find((p) => p.name === "Cebu");
      const cebuCity = listPhCitiesByProvince(cebu!.code).find(
        (c) => c.name === "City of Cebu",
      );
      expect(cebuCity).toBeDefined();

      const barangays = listPhBarangaysByCity(cebuCity!.code);
      expect(barangays.length).toBeGreaterThan(0);

      for (const barangay of barangays) {
        expect(
          barangay.cityCode === cebuCity!.code ||
            barangay.municipalityCode === cebuCity!.code,
        ).toBe(true);
      }

      expect(barangays.some((b) => b.name === "Lahug (Pob.)")).toBe(true);
    });

    it("trims whitespace around cityCode", () => {
      const cebu = listPhProvinces().find((p) => p.name === "Cebu");
      const cebuCity = listPhCitiesByProvince(cebu!.code).find(
        (c) => c.name === "City of Cebu",
      );
      expect(cebuCity).toBeDefined();

      expect(listPhBarangaysByCity(`  ${cebuCity!.code}  `)).toEqual(
        listPhBarangaysByCity(cebuCity!.code),
      );
    });

    it("returns an empty array for empty, whitespace, or invalid city codes", () => {
      expect(listPhBarangaysByCity("")).toEqual([]);
      expect(listPhBarangaysByCity("   ")).toEqual([]);
      expect(listPhBarangaysByCity("000000000")).toEqual([]);
    });
  });
});

describe("GET /api/locations", () => {
  it("returns provinces with cache header", async () => {
    const req = new NextRequest("http://localhost:3000/api/locations?type=provinces");
    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(listPhProvinces().length);
  });

  it("returns cities for a valid provinceCode and 400 when missing", async () => {
    const missingReq = new NextRequest(
      "http://localhost:3000/api/locations?type=cities",
    );
    const missingRes = await GET(missingReq);
    expect(missingRes.status).toBe(400);

    const okReq = new NextRequest(
      `http://localhost:3000/api/locations?type=cities&provinceCode=${NCR_CODE}`,
    );
    const okRes = await GET(okReq);
    expect(okRes.status).toBe(200);
    const body = await okRes.json();
    expect(body.length).toBe(listPhCitiesByProvince(NCR_CODE).length);
  });

  it("returns barangays for a valid cityCode and 400 when missing", async () => {
    const missingReq = new NextRequest(
      "http://localhost:3000/api/locations?type=barangays",
    );
    const missingRes = await GET(missingReq);
    expect(missingRes.status).toBe(400);

    const cebu = listPhProvinces().find((p) => p.name === "Cebu")!;
    const cebuCity = listPhCitiesByProvince(cebu.code).find(
      (c) => c.name === "City of Cebu",
    )!;
    const okReq = new NextRequest(
      `http://localhost:3000/api/locations?type=barangays&cityCode=${cebuCity.code}`,
    );
    const okRes = await GET(okReq);
    expect(okRes.status).toBe(200);
    const body = await okRes.json();
    expect(body.length).toBe(listPhBarangaysByCity(cebuCity.code).length);
  });

  it("returns 400 for missing or invalid type", async () => {
    const missingRes = await GET(
      new NextRequest("http://localhost:3000/api/locations"),
    );
    expect(missingRes.status).toBe(400);

    const invalidRes = await GET(
      new NextRequest("http://localhost:3000/api/locations?type=unknown"),
    );
    expect(invalidRes.status).toBe(400);
  });
});
