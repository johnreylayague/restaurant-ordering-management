import { NextRequest, NextResponse } from "next/server";
import {
  listPhBarangaysByCity,
  listPhCitiesByProvince,
  listPhProvinces,
} from "@/features/customers/services/ph-locations.service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  if (type === "provinces") {
    return NextResponse.json(listPhProvinces(), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (type === "cities") {
    const provinceCode = searchParams.get("provinceCode") ?? "";
    if (!provinceCode.trim()) {
      return NextResponse.json(
        { error: "provinceCode is required." },
        { status: 400 },
      );
    }
    return NextResponse.json(listPhCitiesByProvince(provinceCode), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (type === "barangays") {
    const cityCode = searchParams.get("cityCode") ?? "";
    if (!cityCode.trim()) {
      return NextResponse.json(
        { error: "cityCode is required." },
        { status: 400 },
      );
    }
    return NextResponse.json(listPhBarangaysByCity(cityCode), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  return NextResponse.json(
    { error: "Invalid type. Expected provinces, cities, or barangays." },
    { status: 400 },
  );
}
