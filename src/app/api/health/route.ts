import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "restaurant-ordering-management",
    currency: "PHP",
    timestamp: new Date().toISOString(),
  });
}
