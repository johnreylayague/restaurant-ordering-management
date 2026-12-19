import { beforeEach, describe, expect, it, vi } from "vitest";

const { configMock, apiSignRequestMock, destroyMock, mockServerEnv } =
  vi.hoisted(() => ({
    configMock: vi.fn(),
    apiSignRequestMock: vi.fn(),
    destroyMock: vi.fn(),
    mockServerEnv: {
      CLOUDINARY_CLOUD_NAME: "demo-cloud",
      CLOUDINARY_API_KEY: "test-api-key",
      CLOUDINARY_API_SECRET: "test-api-secret",
      CLOUDINARY_UPLOAD_PRESET: "menu_preset",
      CLOUDINARY_FOLDER: "kusina/menu",
    } as Record<string, string | undefined>,
  }));

vi.mock("server-only", () => ({}));

vi.mock("cloudinary", () => ({
  v2: {
    config: configMock,
    utils: {
      api_sign_request: apiSignRequestMock,
    },
    uploader: {
      destroy: destroyMock,
    },
  },
}));

vi.mock("@/lib/env", () => ({
  serverEnv: mockServerEnv,
}));

import {
  deleteCloudinaryImage,
  deleteCloudinaryImages,
  generateCloudinaryUploadSignature,
  isAllowedCloudinaryImageUrl,
} from "@/lib/cloudinary";

describe("cloudinary utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockServerEnv.CLOUDINARY_CLOUD_NAME = "demo-cloud";
    mockServerEnv.CLOUDINARY_API_KEY = "test-api-key";
    mockServerEnv.CLOUDINARY_API_SECRET = "test-api-secret";
    mockServerEnv.CLOUDINARY_UPLOAD_PRESET = "menu_preset";
    mockServerEnv.CLOUDINARY_FOLDER = "kusina/menu";
  });

  describe("generateCloudinaryUploadSignature", () => {
    it("configures cloudinary and returns signed upload payload with defaults", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
      apiSignRequestMock.mockReturnValueOnce("signed-hash-123");

      const result = generateCloudinaryUploadSignature();
      const expectedTimestamp = Math.floor(
        new Date("2026-01-15T12:00:00Z").getTime() / 1000,
      );

      expect(configMock).toHaveBeenCalledWith({
        cloud_name: "demo-cloud",
        api_key: "test-api-key",
        api_secret: "test-api-secret",
        secure: true,
      });
      expect(apiSignRequestMock).toHaveBeenCalledWith(
        {
          folder: "kusina/menu",
          timestamp: expectedTimestamp,
          upload_preset: "menu_preset",
        },
        "test-api-secret",
      );
      expect(result).toEqual({
        cloudName: "demo-cloud",
        apiKey: "test-api-key",
        timestamp: expectedTimestamp,
        signature: "signed-hash-123",
        folder: "kusina/menu",
        uploadPreset: "menu_preset",
      });

      vi.useRealTimers();
    });

    it("includes optional folder, allowedFormats, and publicId", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
      apiSignRequestMock.mockReturnValueOnce("signed-custom-456");

      const result = generateCloudinaryUploadSignature({
        folder: "kusina/custom",
        allowedFormats: "jpg,png,webp",
        publicId: "adobo-1",
      });
      const expectedTimestamp = Math.floor(
        new Date("2026-01-15T12:00:00Z").getTime() / 1000,
      );

      expect(apiSignRequestMock).toHaveBeenCalledWith(
        {
          folder: "kusina/custom",
          timestamp: expectedTimestamp,
          upload_preset: "menu_preset",
          allowed_formats: "jpg,png,webp",
          public_id: "adobo-1",
        },
        "test-api-secret",
      );
      expect(result).toEqual({
        cloudName: "demo-cloud",
        apiKey: "test-api-key",
        timestamp: expectedTimestamp,
        signature: "signed-custom-456",
        folder: "kusina/custom",
        uploadPreset: "menu_preset",
        allowedFormats: "jpg,png,webp",
        publicId: "adobo-1",
      });

      vi.useRealTimers();
    });

    it("throws when Cloudinary credentials are missing", () => {
      mockServerEnv.CLOUDINARY_API_SECRET = undefined;

      expect(() => generateCloudinaryUploadSignature()).toThrow(
        "Cloudinary credentials and settings are not fully configured.",
      );
      expect(configMock).not.toHaveBeenCalled();
    });
  });

  describe("deleteCloudinaryImage", () => {
    it("returns failure when publicId is empty", async () => {
      const result = await deleteCloudinaryImage("");

      expect(result).toEqual({
        success: false,
        message: "Public ID is required to delete an image.",
      });
      expect(destroyMock).not.toHaveBeenCalled();
    });

    it("returns success when Cloudinary responds with ok", async () => {
      destroyMock.mockResolvedValueOnce({ result: "ok" });

      const result = await deleteCloudinaryImage("kusina/menu/adobo");

      expect(destroyMock).toHaveBeenCalledWith("kusina/menu/adobo", {
        resource_type: "image",
      });
      expect(result).toEqual({
        success: true,
        message: "Image deleted from Cloudinary.",
      });
    });

    it("returns success when Cloudinary responds with not found", async () => {
      destroyMock.mockResolvedValueOnce({ result: "not found" });

      const result = await deleteCloudinaryImage("kusina/menu/missing");

      expect(result.success).toBe(true);
    });

    it("returns failure when Cloudinary responds with unexpected result", async () => {
      destroyMock.mockResolvedValueOnce({ result: "error" });

      const result = await deleteCloudinaryImage("kusina/menu/adobo");

      expect(result).toEqual({
        success: false,
        message: "Cloudinary destroy returned: error",
      });
    });

    it("returns failure when destroy throws an error", async () => {
      destroyMock.mockRejectedValueOnce(new Error("Network timeout"));

      const result = await deleteCloudinaryImage("kusina/menu/adobo");

      expect(result).toEqual({
        success: false,
        message: "Cloudinary delete failed: Network timeout",
      });
    });
  });

  describe("deleteCloudinaryImages", () => {
    it("does nothing for empty or whitespace-only arrays", async () => {
      await deleteCloudinaryImages([]);
      await deleteCloudinaryImages(["", "   "]);

      expect(destroyMock).not.toHaveBeenCalled();
    });

    it("deduplicates and trims public IDs before deleting", async () => {
      destroyMock.mockResolvedValue({ result: "ok" });

      await deleteCloudinaryImages([
        " kusina/menu/img-1 ",
        "kusina/menu/img-2",
        "kusina/menu/img-1",
        "",
      ]);

      expect(destroyMock).toHaveBeenCalledTimes(2);
      expect(destroyMock).toHaveBeenCalledWith("kusina/menu/img-1", {
        resource_type: "image",
      });
      expect(destroyMock).toHaveBeenCalledWith("kusina/menu/img-2", {
        resource_type: "image",
      });
    });
  });

  describe("isAllowedCloudinaryImageUrl", () => {
    it("accepts HTTPS res.cloudinary.com URLs", () => {
      expect(
        isAllowedCloudinaryImageUrl(
          "https://res.cloudinary.com/demo/image/upload/v1/adobo.jpg",
        ),
      ).toBe(true);
      expect(
        isAllowedCloudinaryImageUrl(
          "https://RES.CLOUDINARY.COM/demo/image/upload/v1/adobo.webp",
        ),
      ).toBe(true);
    });

    it("rejects HTTP, non-Cloudinary, and invalid URLs", () => {
      expect(
        isAllowedCloudinaryImageUrl(
          "http://res.cloudinary.com/demo/image/upload/v1/adobo.jpg",
        ),
      ).toBe(false);
      expect(
        isAllowedCloudinaryImageUrl("https://example.com/adobo.jpg"),
      ).toBe(false);
      expect(
        isAllowedCloudinaryImageUrl(
          "https://evil.res.cloudinary.com/demo/adobo.jpg",
        ),
      ).toBe(false);
      expect(isAllowedCloudinaryImageUrl("not-a-url")).toBe(false);
      expect(isAllowedCloudinaryImageUrl("")).toBe(false);
    });
  });
});
