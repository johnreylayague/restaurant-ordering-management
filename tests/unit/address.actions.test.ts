import { beforeEach, describe, expect, it, vi } from "vitest";

const { revalidatePathMock, requirePermissionMock, txMock, transactionMock } =
  vi.hoisted(() => {
    const tx = {
      customerProfile: {
        upsert: vi.fn(),
        findUnique: vi.fn(),
      },
      address: {
        updateMany: vi.fn(),
        create: vi.fn(),
        findFirst: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };

    return {
      revalidatePathMock: vi.fn(),
      requirePermissionMock: vi.fn(),
      txMock: tx,
      transactionMock: vi.fn(async (fn: (client: typeof tx) => unknown) => fn(tx)),
    };
  });

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

vi.mock("@/features/authentication/services/access-control.service", () => ({
  requirePermission: requirePermissionMock,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: transactionMock,
  },
}));

import {
  createCustomerAddressAction,
  deleteCustomerAddressAction,
  setDefaultCustomerAddressAction,
  updateCustomerAddressAction,
} from "@/features/customers/actions/address.actions";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";

const mockUserAccess = {
  userId: "user-1",
  name: "Maria Clara",
};

const validAddressInput = {
  label: "Home",
  street: "123 Mabini Street",
  barangay: "Lahug",
  city: "Cebu City",
  province: "Cebu",
  postalCode: "6000",
  deliveryNotes: "Leave at the gate",
  isDefault: false,
};

describe("address actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requirePermissionMock.mockResolvedValue(mockUserAccess);
    txMock.customerProfile.upsert.mockResolvedValue({ id: 10 });
    txMock.customerProfile.findUnique.mockResolvedValue({ id: 10 });
    txMock.address.updateMany.mockResolvedValue({ count: 1 });
    txMock.address.create.mockResolvedValue({ id: 99 });
    txMock.address.update.mockResolvedValue({ id: 42 });
    txMock.address.delete.mockResolvedValue({ id: 42 });
  });

  describe("createCustomerAddressAction", () => {
    it("upserts customer profile, creates address, and revalidates paths", async () => {
      const result = await createCustomerAddressAction(validAddressInput);

      expect(requirePermissionMock).toHaveBeenCalledWith(
        PERMISSIONS.CUSTOMER_PROFILE_VIEW,
      );
      expect(txMock.customerProfile.upsert).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        update: {},
        create: { userId: "user-1", fullName: "Maria Clara" },
      });
      expect(txMock.address.updateMany).not.toHaveBeenCalled();
      expect(txMock.address.create).toHaveBeenCalledWith({
        data: {
          customerProfileId: 10,
          label: "Home",
          street: "123 Mabini Street",
          barangay: "Lahug",
          city: "Cebu City",
          province: "Cebu",
          postalCode: "6000",
          deliveryNotes: "Leave at the gate",
          latitude: null,
          longitude: null,
          isDefault: false,
        },
      });
      expect(revalidatePathMock).toHaveBeenCalledWith("/customer/profile");
      expect(revalidatePathMock).toHaveBeenCalledWith("/menu");
      expect(result).toEqual({ id: 99 });
    });

    it("clears existing defaults when isDefault is true", async () => {
      await createCustomerAddressAction({
        ...validAddressInput,
        isDefault: true,
      });

      expect(txMock.address.updateMany).toHaveBeenCalledWith({
        where: { customerProfileId: 10 },
        data: { isDefault: false },
      });
      expect(txMock.address.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          customerProfileId: 10,
          isDefault: true,
        }),
      });
    });

    it("rejects invalid input via Zod validation", async () => {
      await expect(
        createCustomerAddressAction({
          ...validAddressInput,
          label: "   ",
          street: "12",
        }),
      ).rejects.toThrow();

      expect(transactionMock).not.toHaveBeenCalled();
      expect(revalidatePathMock).not.toHaveBeenCalled();
    });

    it("saves valid latitude and longitude coordinates including boundary values", async () => {
      await createCustomerAddressAction({
        ...validAddressInput,
        latitude: -90,
        longitude: 180,
      });

      expect(txMock.address.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          latitude: -90,
          longitude: 180,
        }),
      });

      await createCustomerAddressAction({
        ...validAddressInput,
        latitude: 90,
        longitude: -180,
      });

      expect(txMock.address.create).toHaveBeenLastCalledWith({
        data: expect.objectContaining({
          latitude: 90,
          longitude: -180,
        }),
      });
    });

    it("accepts null latitude and longitude", async () => {
      await createCustomerAddressAction({
        ...validAddressInput,
        latitude: null,
        longitude: null,
      });

      expect(txMock.address.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          latitude: null,
          longitude: null,
        }),
      });
    });

    it("rejects out-of-bounds or non-finite latitude and longitude", async () => {
      for (const coords of [
        { latitude: -90.0001, longitude: 0 },
        { latitude: 90.0001, longitude: 0 },
        { latitude: 0, longitude: -180.0001 },
        { latitude: 0, longitude: 180.0001 },
        { latitude: Number.NaN, longitude: 0 },
        { latitude: 0, longitude: Number.POSITIVE_INFINITY },
      ]) {
        await expect(
          createCustomerAddressAction({
            ...validAddressInput,
            ...coords,
          }),
        ).rejects.toThrow();
      }

      expect(transactionMock).not.toHaveBeenCalled();
      expect(revalidatePathMock).not.toHaveBeenCalled();
    });
  });

  describe("updateCustomerAddressAction", () => {
    it("throws Address not found when address does not belong to the user profile", async () => {
      txMock.address.findFirst.mockResolvedValue(null);

      await expect(
        updateCustomerAddressAction(42, validAddressInput),
      ).rejects.toThrow("Address not found.");

      expect(txMock.address.findFirst).toHaveBeenCalledWith({
        where: { id: 42, customerProfileId: 10 },
        select: { id: true },
      });
      expect(txMock.address.update).not.toHaveBeenCalled();
      expect(revalidatePathMock).not.toHaveBeenCalled();
    });

    it("clears other defaults when isDefault is true and updates all fields", async () => {
      txMock.address.findFirst.mockResolvedValue({ id: 42 });

      const result = await updateCustomerAddressAction(42, {
        ...validAddressInput,
        label: "Office",
        postalCode: "1200",
        deliveryNotes: "Call upon arrival",
        isDefault: true,
      });

      expect(txMock.address.updateMany).toHaveBeenCalledWith({
        where: { customerProfileId: 10, id: { not: 42 } },
        data: { isDefault: false },
      });
      expect(txMock.address.update).toHaveBeenCalledWith({
        where: { id: 42 },
        data: {
          label: "Office",
          street: "123 Mabini Street",
          barangay: "Lahug",
          city: "Cebu City",
          province: "Cebu",
          postalCode: "1200",
          deliveryNotes: "Call upon arrival",
          latitude: null,
          longitude: null,
          isDefault: true,
        },
      });
      expect(revalidatePathMock).toHaveBeenCalledWith("/customer/profile");
      expect(revalidatePathMock).toHaveBeenCalledWith("/menu");
      expect(result).toEqual({ id: 42 });
    });

    it("updates latitude and longitude when provided", async () => {
      txMock.address.findFirst.mockResolvedValue({ id: 42 });

      await updateCustomerAddressAction(42, {
        ...validAddressInput,
        latitude: 10.3157,
        longitude: 123.8854,
      });

      expect(txMock.address.update).toHaveBeenCalledWith({
        where: { id: 42 },
        data: expect.objectContaining({
          latitude: 10.3157,
          longitude: 123.8854,
        }),
      });
    });

    it("rejects out-of-bounds latitude and longitude on update", async () => {
      await expect(
        updateCustomerAddressAction(42, {
          ...validAddressInput,
          latitude: 91,
          longitude: 181,
        }),
      ).rejects.toThrow();

      expect(transactionMock).not.toHaveBeenCalled();
    });
  });

  describe("setDefaultCustomerAddressAction", () => {
    it("throws Address not found when address does not belong to the user profile", async () => {
      txMock.address.findFirst.mockResolvedValue(null);

      await expect(setDefaultCustomerAddressAction(42)).rejects.toThrow(
        "Address not found.",
      );

      expect(txMock.address.updateMany).not.toHaveBeenCalled();
      expect(txMock.address.update).not.toHaveBeenCalled();
    });

    it("clears other defaults and sets the target address as default", async () => {
      txMock.address.findFirst.mockResolvedValue({ id: 42 });

      await setDefaultCustomerAddressAction(42);

      expect(txMock.address.updateMany).toHaveBeenCalledWith({
        where: { customerProfileId: 10 },
        data: { isDefault: false },
      });
      expect(txMock.address.update).toHaveBeenCalledWith({
        where: { id: 42 },
        data: { isDefault: true },
      });
      expect(revalidatePathMock).toHaveBeenCalledWith("/customer/profile");
      expect(revalidatePathMock).toHaveBeenCalledWith("/menu");
    });
  });

  describe("deleteCustomerAddressAction", () => {
    it("throws Address not found when address does not belong to the user profile", async () => {
      txMock.address.findFirst.mockResolvedValue(null);

      await expect(deleteCustomerAddressAction(42)).rejects.toThrow(
        "Address not found.",
      );

      expect(txMock.address.delete).not.toHaveBeenCalled();
    });

    it("deletes the default address and promotes the most recent remaining address", async () => {
      txMock.address.findFirst
        .mockResolvedValueOnce({ id: 42, isDefault: true })
        .mockResolvedValueOnce({ id: 77 });

      await deleteCustomerAddressAction(42);

      expect(txMock.address.delete).toHaveBeenCalledWith({ where: { id: 42 } });
      expect(txMock.address.findFirst).toHaveBeenNthCalledWith(2, {
        where: { customerProfileId: 10 },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true },
      });
      expect(txMock.address.update).toHaveBeenCalledWith({
        where: { id: 77 },
        data: { isDefault: true },
      });
      expect(revalidatePathMock).toHaveBeenCalledWith("/customer/profile");
      expect(revalidatePathMock).toHaveBeenCalledWith("/menu");
    });

    it("does not promote anything when deleting a non-default address", async () => {
      txMock.address.findFirst.mockResolvedValueOnce({
        id: 42,
        isDefault: false,
      });

      await deleteCustomerAddressAction(42);

      expect(txMock.address.delete).toHaveBeenCalledWith({ where: { id: 42 } });
      expect(txMock.address.findFirst).toHaveBeenCalledTimes(1);
      expect(txMock.address.update).not.toHaveBeenCalled();
    });

    it("does not promote anything when deleting the default address and no addresses remain", async () => {
      txMock.address.findFirst
        .mockResolvedValueOnce({ id: 42, isDefault: true })
        .mockResolvedValueOnce(null);

      await deleteCustomerAddressAction(42);

      expect(txMock.address.delete).toHaveBeenCalledWith({ where: { id: 42 } });
      expect(txMock.address.update).not.toHaveBeenCalled();
    });
  });
});
