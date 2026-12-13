import { describe, expect, it } from "vitest";
import { formatManilaDateTime, formatPHP } from "@/lib/currency";

describe("currency and locale utilities", () => {
  it("formats numeric PHP amounts with two decimal places", () => {
    expect(formatPHP(150)).toContain("150.00");
    expect(formatPHP(150)).toContain("₱");
    expect(formatPHP("1250.5")).toContain("1,250.50");
  });

  it("handles invalid numeric input safely by defaulting to zero", () => {
    expect(formatPHP(Number.NaN)).toContain("0.00");
    expect(formatPHP("not-a-number")).toContain("0.00");
  });

  it("formats UTC dates in Asia/Manila timezone", () => {
    const formatted = formatManilaDateTime("2026-01-15T00:00:00.000Z");
    expect(formatted).toContain("2026");
    expect(formatted).toContain("8:00");
  });
});
