import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  mockTransaction,
  mockUserUpdate,
  mockSessionDeleteMany,
  mockAuditLogCreate,
  mockEnsureRbacManagersRemainInTransaction,
} = vi.hoisted(() => ({
  mockTransaction: vi.fn(),
  mockUserUpdate: vi.fn(),
  mockSessionDeleteMany: vi.fn(),
  mockAuditLogCreate: vi.fn(),
  mockEnsureRbacManagersRemainInTransaction: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("better-auth/crypto", () => ({
  hashPassword: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: mockTransaction,
  },
}));
vi.mock("@/features/rbac/services/rbac-guard.service", async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import("@/features/rbac/services/rbac-guard.service")
    >();
  return {
    ...actual,
    ensureRbacManagersRemainInTransaction:
      mockEnsureRbacManagersRemainInTransaction,
  };
});

import { RBAC_ERROR_CODES } from "@/features/rbac/constants/rbac.constants";
import { RbacPolicyError } from "@/features/rbac/services/rbac-guard.service";
import { updateUserStatus } from "@/features/rbac/services/rbac-admin.service";

describe("updateUserStatus", () => {
  const mockTx = {
    user: { update: mockUserUpdate },
    session: { deleteMany: mockSessionDeleteMany },
    auditLog: { create: mockAuditLogCreate },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockTransaction.mockImplementation(async (callback) => callback(mockTx));
    mockUserUpdate.mockResolvedValue({ id: "user-2", isActive: false });
    mockSessionDeleteMany.mockResolvedValue({ count: 2 });
    mockAuditLogCreate.mockResolvedValue({ id: 1 });
    mockEnsureRbacManagersRemainInTransaction.mockResolvedValue(undefined);
  });

  it("throws RbacPolicyError with SELF_LOCKOUT_PREVENTED on self-deactivation", async () => {
    await expect(
      updateUserStatus("user-1", { userId: "user-1", isActive: false }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof RbacPolicyError &&
        err.code === RBAC_ERROR_CODES.SELF_LOCKOUT_PREVENTED,
    );

    expect(mockTransaction).not.toHaveBeenCalled();
    expect(mockUserUpdate).not.toHaveBeenCalled();
    expect(mockSessionDeleteMany).not.toHaveBeenCalled();
    expect(mockAuditLogCreate).not.toHaveBeenCalled();
  });

  it("deactivates a user, checks remaining RBAC managers, deletes sessions, and logs audit entry", async () => {
    await updateUserStatus("admin-1", { userId: "user-2", isActive: false });

    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: "user-2" },
      data: { isActive: false },
    });
    expect(mockEnsureRbacManagersRemainInTransaction).toHaveBeenCalledWith(
      mockTx,
      "admin-1",
    );
    expect(mockSessionDeleteMany).toHaveBeenCalledWith({
      where: { userId: "user-2" },
    });
    expect(mockAuditLogCreate).toHaveBeenCalledWith({
      data: {
        actorId: "admin-1",
        action: "rbac.user_status.update",
        entityType: "User",
        entityId: "user-2",
        metadata: { isActive: false },
      },
    });
  });

  it("reactivates a user without deleting sessions and logs audit entry", async () => {
    mockUserUpdate.mockResolvedValue({ id: "user-2", isActive: true });

    await updateUserStatus("admin-1", { userId: "user-2", isActive: true });

    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: "user-2" },
      data: { isActive: true },
    });
    expect(mockEnsureRbacManagersRemainInTransaction).not.toHaveBeenCalled();
    expect(mockSessionDeleteMany).not.toHaveBeenCalled();
    expect(mockAuditLogCreate).toHaveBeenCalledWith({
      data: {
        actorId: "admin-1",
        action: "rbac.user_status.update",
        entityType: "User",
        entityId: "user-2",
        metadata: { isActive: true },
      },
    });
  });

  it("throws and aborts transaction if user is the last active RBAC manager", async () => {
    mockEnsureRbacManagersRemainInTransaction.mockRejectedValue(
      new RbacPolicyError(
        RBAC_ERROR_CODES.LAST_RBAC_MANAGER_PREVENTED,
        "Cannot remove the last active RBAC manager.",
      ),
    );

    await expect(
      updateUserStatus("admin-1", { userId: "user-2", isActive: false }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof RbacPolicyError &&
        err.code === RBAC_ERROR_CODES.LAST_RBAC_MANAGER_PREVENTED,
    );

    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: "user-2" },
      data: { isActive: false },
    });
    expect(mockEnsureRbacManagersRemainInTransaction).toHaveBeenCalledWith(
      mockTx,
      "admin-1",
    );
    expect(mockSessionDeleteMany).not.toHaveBeenCalled();
    expect(mockAuditLogCreate).not.toHaveBeenCalled();
  });
});
