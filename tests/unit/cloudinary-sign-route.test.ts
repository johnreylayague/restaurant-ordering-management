import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const {
  requirePermissionMock,
  generateCloudinaryUploadSignatureMock,
  loggerErrorMock,
} = vi.hoisted(() => ({
  requirePermissionMock: vi.fn(),
  generateCloudinaryUploadSignatureMock: vi.fn(),
  loggerErrorMock: vi.fn(),
}));

vi.mock("@/features/authentication/services/access-control.service", () => ({
  requirePermission: requirePermissionMock,
}));

vi.mock("@/lib/cloudinary", () => ({
  ALLOWED_MENU_IMAGE_FORMATS: "jpg,jpeg,png,webp",
  generateCloudinaryUploadSignature: generateCloudinaryUploadSignatureMock,
}));

vi.mock("@/lib/logger", () => ({
  logger: {
    error: loggerErrorMock,
  },
}));

import { POST } from "@/app/api/cloudinary/sign/route";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { resetRateLimitsForTests } from "@/lib/rate-limit";

describe("POST /api/cloudinary/sign", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitsForTests();
  });

  it("returns 401 when unauthenticated", async () => {
    requirePermissionMock.mockRejectedValueOnce(
      new Error("UNAUTHORIZED: Sign in required"),
    );

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body).toEqual({
      success: false,
      error: "UNAUTHORIZED: Sign in required",
    });
    expect(generateCloudinaryUploadSignatureMock).not.toHaveBeenCalled();
  });

  it("returns 403 when lacking MENU_MANAGE permission", async () => {
    requirePermissionMock.mockRejectedValueOnce(
      new Error("FORBIDDEN: Missing permission menu.manage"),
    );

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body).toEqual({
      success: false,
      error: "FORBIDDEN: Missing permission menu.manage",
    });
    expect(generateCloudinaryUploadSignatureMock).not.toHaveBeenCalled();
  });

  it("returns 200 with signature payload when authorized", async () => {
    requirePermissionMock.mockResolvedValueOnce({ userId: "admin-1" });
    generateCloudinaryUploadSignatureMock.mockReturnValueOnce({
      cloudName: "demo-cloud",
      apiKey: "test-api-key",
      timestamp: 1736942400,
      signature: "sig-xyz",
      folder: "kusina/menu",
      uploadPreset: "menu_preset",
      allowedFormats: "jpg,jpeg,png,webp",
    });

    const response = await POST();
    const body = await response.json();

    expect(requirePermissionMock).toHaveBeenCalledWith(PERMISSIONS.MENU_MANAGE);
    expect(generateCloudinaryUploadSignatureMock).toHaveBeenCalledWith({
      allowedFormats: "jpg,jpeg,png,webp",
    });
    expect(response.status).toBe(200);
    expect(body).toEqual({
      success: true,
      cloudName: "demo-cloud",
      apiKey: "test-api-key",
      timestamp: 1736942400,
      signature: "sig-xyz",
      folder: "kusina/menu",
      uploadPreset: "menu_preset",
      allowedFormats: "jpg,jpeg,png,webp",
    });
  });

  it("returns 429 when rate limit is exceeded for a user", async () => {
    requirePermissionMock.mockResolvedValue({ userId: "rate-limited-user" });
    generateCloudinaryUploadSignatureMock.mockReturnValue({
      cloudName: "demo-cloud",
      apiKey: "test-api-key",
      timestamp: 1736942400,
      signature: "sig-xyz",
      folder: "kusina/menu",
      uploadPreset: "menu_preset",
      allowedFormats: "jpg,jpeg,png,webp",
    });

    for (let i = 0; i < 15; i++) {
      const res = await POST();
      expect(res.status).toBe(200);
    }

    const blocked = await POST();
    const body = await blocked.json();
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
    expect(body.success).toBe(false);
  });

  it("returns 500 when signature generation fails", async () => {
    requirePermissionMock.mockResolvedValueOnce({ userId: "admin-1" });
    generateCloudinaryUploadSignatureMock.mockImplementationOnce(() => {
      throw new Error("Missing credentials");
    });

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({
      success: false,
      error: "Image upload is not configured or temporarily unavailable.",
    });
    expect(loggerErrorMock).toHaveBeenCalled();
  });
});
