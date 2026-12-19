"use client";

import { useRef, useState } from "react";
import {
  LuImagePlus,
  LuStar,
  LuTrash2,
  LuUpload,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const MAX_MENU_IMAGES = 5;
export const MAX_MENU_IMAGE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_MENU_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export interface SavedMenuImage {
  id: number;
  imageUrl: string;
  publicId: string;
  isPrimary: boolean;
}

export interface PendingMenuImage {
  tempId: string;
  file: File;
  previewUrl: string;
}

export type PrimaryImageSelection =
  | { kind: "saved"; id: number }
  | { kind: "pending"; tempId: string }
  | null;

interface CloudinarySignResponse {
  success: boolean;
  error?: string;
  cloudName?: string;
  apiKey?: string;
  timestamp?: number;
  signature?: string;
  folder?: string;
  uploadPreset?: string;
  allowedFormats?: string;
}

interface CloudinaryUploadResponse {
  secure_url?: string;
  public_id?: string;
  error?: { message?: string };
}

export function revokePendingImageUrls(images: PendingMenuImage[]) {
  for (const img of images) {
    URL.revokeObjectURL(img.previewUrl);
  }
}

export async function uploadMenuImagesToCloudinary(
  files: File[],
  onProgress?: (current: number, total: number) => void,
): Promise<{ imageUrl: string; publicId: string }[]> {
  if (files.length === 0) return [];

  const signResponse = await fetch("/api/cloudinary/sign", {
    method: "POST",
  });
  const signData = (await signResponse.json()) as CloudinarySignResponse;

  if (
    !signResponse.ok ||
    !signData.success ||
    !signData.cloudName ||
    !signData.apiKey ||
    !signData.timestamp ||
    !signData.signature ||
    !signData.folder ||
    !signData.uploadPreset
  ) {
    throw new Error(
      signData.error ?? "Unable to prepare image upload. Please try again.",
    );
  }

  const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(signData.cloudName)}/image/upload`;
  const uploaded: { imageUrl: string; publicId: string }[] = [];

  for (let i = 0; i < files.length; i++) {
    onProgress?.(i + 1, files.length);
    const formData = new FormData();
    formData.append("file", files[i]);
    formData.append("api_key", signData.apiKey);
    formData.append("timestamp", String(signData.timestamp));
    formData.append("signature", signData.signature);
    formData.append("folder", signData.folder);
    formData.append("upload_preset", signData.uploadPreset);
    if (signData.allowedFormats) {
      formData.append("allowed_formats", signData.allowedFormats);
    }

    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
    });
    const uploadData = (await uploadResponse.json()) as CloudinaryUploadResponse;

    if (!uploadResponse.ok || !uploadData.secure_url || !uploadData.public_id) {
      throw new Error(
        uploadData.error?.message ??
          `Failed to upload "${files[i].name}". Please try again.`,
      );
    }

    uploaded.push({
      imageUrl: uploadData.secure_url,
      publicId: uploadData.public_id,
    });
  }

  return uploaded;
}

interface MenuImageUploaderProps {
  savedImages: SavedMenuImage[];
  pendingImages: PendingMenuImage[];
  primarySelection: PrimaryImageSelection;
  onAddPending: (items: PendingMenuImage[]) => void;
  onRemoveSaved: (id: number) => void;
  onRemovePending: (tempId: string) => void;
  onSelectPrimary: (selection: PrimaryImageSelection) => void;
  disabled?: boolean;
}

export function MenuImageUploader({
  savedImages,
  pendingImages,
  primarySelection,
  onAddPending,
  onRemoveSaved,
  onRemovePending,
  onSelectPrimary,
  disabled = false,
}: MenuImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalCount = savedImages.length + pendingImages.length;
  const remainingSlots = MAX_MENU_IMAGES - totalCount;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selectedFiles.length === 0) return;

    setError(null);

    if (selectedFiles.length > remainingSlots) {
      setError(
        remainingSlots <= 0
          ? `Maximum of ${MAX_MENU_IMAGES} photos reached. Remove a photo to add another.`
          : `You can only add ${remainingSlots} more photo${remainingSlots === 1 ? "" : "s"} (max ${MAX_MENU_IMAGES} total).`,
      );
      return;
    }

    const acceptedTypes = new Set<string>(ACCEPTED_MENU_IMAGE_TYPES);
    const validItems: PendingMenuImage[] = [];

    for (const file of selectedFiles) {
      if (!acceptedTypes.has(file.type)) {
        setError(
          `"${file.name}" is not a supported format. Use JPEG, PNG, or WebP.`,
        );
        revokePendingImageUrls(validItems);
        return;
      }
      if (file.size > MAX_MENU_IMAGE_BYTES) {
        setError(`"${file.name}" exceeds the 5 MB file size limit.`);
        revokePendingImageUrls(validItems);
        return;
      }
      validItems.push({
        tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    onAddPending(validItems);
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-foreground">
            Product Photos ({totalCount}/{MAX_MENU_IMAGES})
          </p>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, or WebP up to 5 MB each. Photos upload when you save.
          </p>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            disabled={disabled || remainingSlots <= 0}
            onChange={handleFileChange}
            aria-label="Upload product photos"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled || remainingSlots <= 0}
            onClick={() => inputRef.current?.click()}
          >
            <LuUpload className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Add Photos
          </Button>
        </div>
      </div>

      {/* Inline error */}
      {error && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}

      {/* Photo grid */}
      {totalCount === 0 ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-6 text-center transition-colors hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LuImagePlus className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <span className="text-sm font-medium text-foreground">
            Click to choose product photos
          </span>
          <span className="text-xs text-muted-foreground">
            Up to {MAX_MENU_IMAGES} photos (JPEG, PNG, WebP, max 5 MB each)
          </span>
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {savedImages.map((img, index) => {
            const isPrimary =
              primarySelection?.kind === "saved" &&
              primarySelection.id === img.id;
            return (
              <div
                key={`saved-${img.id}`}
                className="group relative overflow-hidden rounded-lg border bg-card"
              >
                <div className="relative aspect-[4/3] w-full bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.imageUrl}
                    alt={`Saved product photo ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {isPrimary && (
                    <Badge className="absolute top-2 left-2 gap-1 bg-primary text-primary-foreground shadow-xs">
                      <LuStar className="h-3 w-3" aria-hidden="true" />
                      Primary
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1 border-t bg-card px-2 py-1.5">
                  {isPrimary ? (
                    <span className="text-xs font-medium text-primary">
                      Cover photo
                    </span>
                  ) : (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={disabled}
                      onClick={() =>
                        onSelectPrimary({ kind: "saved", id: img.id })
                      }
                    >
                      Set as Primary
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="outline"
                    disabled={disabled}
                    className="border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20"
                    onClick={() => onRemoveSaved(img.id)}
                    aria-label={`Remove saved photo ${index + 1}`}
                  >
                    <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            );
          })}

          {pendingImages.map((img, index) => {
            const isPrimary =
              primarySelection?.kind === "pending" &&
              primarySelection.tempId === img.tempId;
            return (
              <div
                key={`pending-${img.tempId}`}
                className="group relative overflow-hidden rounded-lg border border-primary/30 bg-card"
              >
                <div className="relative aspect-[4/3] w-full bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.previewUrl}
                    alt={`Pending upload ${img.file.name}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                    {isPrimary && (
                      <Badge className="gap-1 bg-primary text-primary-foreground shadow-xs">
                        <LuStar className="h-3 w-3" aria-hidden="true" />
                        Primary
                      </Badge>
                    )}
                    <Badge variant="secondary" className="shadow-xs">
                      New
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-1 border-t bg-card px-2 py-1.5">
                  {isPrimary ? (
                    <span className="text-xs font-medium text-primary">
                      Cover photo
                    </span>
                  ) : (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={disabled}
                      onClick={() =>
                        onSelectPrimary({ kind: "pending", tempId: img.tempId })
                      }
                    >
                      Set as Primary
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="outline"
                    disabled={disabled}
                    className="border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20"
                    onClick={() => onRemovePending(img.tempId)}
                    aria-label={`Remove pending photo ${index + 1}`}
                  >
                    <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
