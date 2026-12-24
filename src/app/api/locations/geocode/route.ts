import { NextRequest, NextResponse } from "next/server";
import { getServiceAreaCenter } from "@/features/customers/services/ph-locations.service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const province = (searchParams.get("province") ?? "").trim();
  const city = (searchParams.get("city") ?? "").trim();

  if (!province && !city) {
    return NextResponse.json(
      { error: "province or city is required." },
      { status: 400 },
    );
  }

  const coords = getServiceAreaCenter(province, city);
  if (!coords) {
    return NextResponse.json(
      { error: "Location is outside our delivery area." },
      { status: 404 },
    );
  }

  return NextResponse.json(coords, {
    headers: { "Cache-Control": "public, max-age=86400" },
  });
}
