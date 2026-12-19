import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { serverEnv } from "@/lib/env";

export const ALLOWED_CLOUDINARY_HOSTS = ["res.cloudinary.com"] as const;
export const ALLOWED_MENU_IMAGE_FORMATS = "jpg,jpeg,png,webp";
export const MAX_MENU_IMAGES_PER_PRODUCT = 5;
export const MAX_MENU_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface CloudinaryUploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  uploadPreset: string;
  allowedFormats?: string;
  publicId?: string;
}

function getConfiguredCloudinary() {
  const cloudName = serverEnv.CLOUDINARY_CLOUD_NAME;
  const apiKey = serverEnv.CLOUDINARY_API_KEY;
  const apiSecret = serverEnv.CLOUDINARY_API_SECRET;
  const uploadPreset = serverEnv.CLOUDINARY_UPLOAD_PRESET;
  const folder = serverEnv.CLOUDINARY_FOLDER;

  if (!cloudName || !apiKey || !apiSecret || !uploadPreset || !folder) {
    throw new Error(
      "Cloudinary credentials and settings are not fully configured.",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return { cloudName, apiKey, apiSecret, uploadPreset, folder };
}

export function generateCloudinaryUploadSignature(options?: {
  folder?: string;
  allowedFormats?: string;
  publicId?: string;
}): CloudinaryUploadSignature {
  const { cloudName, apiKey, apiSecret, uploadPreset, folder: defaultFolder } =
    getConfiguredCloudinary();

  const folder = options?.folder || defaultFolder;
  const timestamp = Math.floor(Date.now() / 1000);

  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp,
    upload_preset: uploadPreset,
  };

  if (options?.allowedFormats) {
    paramsToSign.allowed_formats = options.allowedFormats;
  }
  if (options?.publicId) {
    paramsToSign.public_id = options.publicId;
  }

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder,
    uploadPreset,
    ...(options?.allowedFormats
      ? { allowedFormats: options.allowedFormats }
      : {}),
    ...(options?.publicId ? { publicId: options.publicId } : {}),
  };
}

export async function deleteCloudinaryImage(
  publicId: string,
): Promise<{ success: boolean; message: string }> {
  if (!publicId) {
    return {
      success: false,
      message: "Public ID is required to delete an image.",
    };
  }

  try {
    getConfiguredCloudinary();
    const result = (await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    })) as { result?: string };

    if (result?.result === "ok" || result?.result === "not found") {
      return {
        success: true,
        message: "Image deleted from Cloudinary.",
      };
    }

    return {
      success: false,
      message: `Cloudinary destroy returned: ${String(result?.result ?? "unknown")}`,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown Cloudinary error";
    return {
      success: false,
      message: `Cloudinary delete failed: ${message}`,
    };
  }
}

export async function deleteCloudinaryImages(
  publicIds: string[],
): Promise<void> {
  const uniqueIds = Array.from(
    new Set(publicIds.map((id) => id.trim()).filter(Boolean)),
  );
  if (uniqueIds.length === 0) return;

  await Promise.allSettled(uniqueIds.map((id) => deleteCloudinaryImage(id)));
}

export function isAllowedCloudinaryImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return (ALLOWED_CLOUDINARY_HOSTS as readonly string[]).includes(host);
  } catch {
    return false;
  }
}
