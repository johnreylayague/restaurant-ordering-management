import { describe, expect, it } from "vitest";
import { updateCustomerProfileSchema } from "@/features/customers/schemas/customer-profile.schema";

describe("updateCustomerProfileSchema", () => {
  it("accepts valid name and phone and strips unknown fields like email", () => {
    const parsed = updateCustomerProfileSchema.parse({
      name: "  Maria Clara  ",
      phone: " +63 917 123 4567 ",
      email: "attacker@example.com",
    } as unknown);

    expect(parsed).toEqual({
      name: "Maria Clara",
      phone: "+63 917 123 4567",
    });
    expect("email" in parsed).toBe(false);
  });

  it("allows empty phone", () => {
    const parsed = updateCustomerProfileSchema.parse({
      name: "Juan Dela Cruz",
      phone: "",
    });

    expect(parsed).toEqual({
      name: "Juan Dela Cruz",
      phone: "",
    });
  });

  it("rejects short names and invalid phone numbers", () => {
    expect(
      updateCustomerProfileSchema.safeParse({
        name: "A",
        phone: "09171234567",
      }).success,
    ).toBe(false);

    expect(
      updateCustomerProfileSchema.safeParse({
        name: "Juan Dela Cruz",
        phone: "123",
      }).success,
    ).toBe(false);

    expect(
      updateCustomerProfileSchema.safeParse({
        name: "Juan Dela Cruz",
        phone: "abc-def-ghij",
      }).success,
    ).toBe(false);
  });
});
