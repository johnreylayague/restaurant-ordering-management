"use client";

import Image from "next/image";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  LuEye,
  LuGlobe,
  LuImageOff,
  LuLoaderCircle,
  LuLock,
  LuPencil,
  LuRotateCcw,
  LuSearch,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  resetRouteSeoAction,
  saveRouteSeoAction,
} from "@/features/seo/actions/seo.actions";
import {
  DEFAULT_SITE_DESCRIPTION,
  SITE_NAME,
} from "@/features/seo/constants/seo-routes.constants";
import {
  pageSeoInputSchema,
  type PageSeoFormValues,
  type PageSeoParsedInput,
} from "@/features/seo/schemas/seo.schema";
import type { RouteSeoEntry } from "@/features/seo/services/seo.service";
import { cn } from "@/lib/utils";

interface SeoEditDialogProps {
  entry: RouteSeoEntry;
  canSave: boolean;
  canReset: boolean;
}

const RECOMMENDED_TITLE_LENGTH = 60;
const MAX_TITLE_LENGTH = 160;
const RECOMMENDED_DESCRIPTION_LENGTH = 160;
const MAX_DESCRIPTION_LENGTH = 320;
const SITE_DOMAIN = "kusinacentral.ph";

function isPreviewableImageUrl(value: string | undefined): boolean {
  if (!value) {
    return false;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return false;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function buildDefaultValues(entry: RouteSeoEntry): PageSeoFormValues {
  const dbDefaultDescription =
    entry.defaultDescription !== DEFAULT_SITE_DESCRIPTION
      ? entry.defaultDescription
      : "";

  return {
    path: entry.path,
    metaTitle: entry.metaTitle ?? entry.defaultTitle,
    metaDescription: entry.metaDescription ?? dbDefaultDescription,
    ogTitle: entry.ogTitle ?? "",
    ogDescription: entry.ogDescription ?? "",
    ogImageUrl: entry.ogImageUrl ?? "",
    canonicalUrl: entry.canonicalUrl ?? "",
    noIndex: entry.lockNoIndex ? true : entry.noIndex,
  };
}

export function SeoEditDialog({
  entry,
  canSave,
  canReset,
}: SeoEditDialogProps) {
  const canManage = canSave;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [imageErrorUrl, setImageErrorUrl] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const [isResetting, startResetting] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<PageSeoFormValues, unknown, PageSeoParsedInput>({
    resolver: zodResolver(pageSeoInputSchema) as unknown as Resolver<
      PageSeoFormValues,
      unknown,
      PageSeoParsedInput
    >,
    defaultValues: buildDefaultValues(entry),
  });

  useEffect(() => {
    if (open) {
      reset(buildDefaultValues(entry));
    }
  }, [open, entry, reset]);

  const watchedMetaTitle = useWatch({ control, name: "metaTitle" }) ?? "";
  const watchedMetaDescription =
    useWatch({ control, name: "metaDescription" }) ?? "";
  const watchedOgImageUrl = useWatch({ control, name: "ogImageUrl" }) ?? "";
  const watchedNoIndex = useWatch({ control, name: "noIndex" }) ?? false;

  const isBusy = isSaving || isResetting;
  const effectiveNoIndex = entry.lockNoIndex ? true : Boolean(watchedNoIndex);

  const previewTitleRaw =
    watchedMetaTitle.trim().length > 0
      ? watchedMetaTitle.trim()
      : entry.defaultTitle;
  const previewTitle =
    entry.path === "/" || previewTitleRaw.includes(SITE_NAME)
      ? previewTitleRaw
      : `${previewTitleRaw} | ${SITE_NAME}`;

  const previewDescription =
    watchedMetaDescription.trim().length > 0
      ? watchedMetaDescription.trim()
      : entry.defaultDescription;

  const trimmedOgImageUrl = watchedOgImageUrl.trim();
  const canPreviewImage =
    isPreviewableImageUrl(trimmedOgImageUrl) &&
    imageErrorUrl !== trimmedOgImageUrl;

  function handleOpenClick() {
    setOpen(true);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!isBusy) {
      setOpen(nextOpen);
    }
  }

  function handleCloseClick() {
    if (!isBusy) {
      setOpen(false);
    }
  }

  function handleNoIndexChange(checked: boolean) {
    if (entry.lockNoIndex || !canManage) {
      return;
    }
    setValue("noIndex", Boolean(checked), { shouldDirty: true });
  }

  function handleImageError() {
    setImageErrorUrl(trimmedOgImageUrl);
  }

  function onSubmit(values: PageSeoParsedInput) {
    if (!canManage) {
      return;
    }

    startSaving(async () => {
      const result = await saveRouteSeoAction({
        path: entry.path,
        metaTitle: values.metaTitle ?? "",
        metaDescription: values.metaDescription ?? "",
        ogTitle: values.ogTitle ?? "",
        ogDescription: values.ogDescription ?? "",
        ogImageUrl: values.ogImageUrl ?? "",
        canonicalUrl: values.canonicalUrl ?? "",
        noIndex: entry.lockNoIndex ? true : Boolean(values.noIndex),
      });

      if (!result.success) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            const firstMessage = messages?.[0];
            if (firstMessage) {
              setError(field as keyof PageSeoFormValues, {
                type: "server",
                message: firstMessage,
              });
            }
          }
        }
        toast.error(result.error ?? "Failed to save SEO settings.");
        return;
      }

      toast.success(`Saved SEO meta tags for ${entry.path}.`);
      setOpen(false);
      router.refresh();
    });
  }

  function handleResetToDefault() {
    if (!canManage || !entry.isCustomized) {
      return;
    }

    startResetting(async () => {
      const result = await resetRouteSeoAction(entry.path);
      if (!result.success) {
        toast.error(result.error ?? "Failed to reset SEO settings.");
        return;
      }

      toast.success(`Reset SEO meta tags for ${entry.path} to defaults.`);
      setOpen(false);
      router.refresh();
    });
  }

  const handleFormSubmit = handleSubmit(onSubmit);

  const titleLength = watchedMetaTitle.length;
  const descriptionLength = watchedMetaDescription.length;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleOpenClick}
        aria-label={
          canManage ? `Edit SEO for ${entry.label}` : `View SEO for ${entry.label}`
        }
      >
        {canManage ? (
          <>
            <LuPencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Edit
          </>
        ) : (
          <>
            <LuEye className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            View
          </>
        )}
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuGlobe className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="truncate">
                  {canManage ? "Edit SEO Meta Tags" : "SEO Meta Tags"}:{" "}
                  {entry.label}
                </DialogTitle>
                <DialogDescription className="mt-0.5 flex items-center gap-2">
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
                    {entry.path}
                  </code>
                  {entry.isCustomized ? (
                    <Badge variant="default" className="text-[11px]">
                      Custom
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[11px]">
                      Default
                    </Badge>
                  )}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form
            id={`seo-form-${entry.path}`}
            onSubmit={handleFormSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <section className="space-y-3 rounded-lg border bg-card/50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <LuSearch className="h-3.5 w-3.5" aria-hidden="true" />
                    Search Result Preview
                  </div>
                  {effectiveNoIndex ? (
                    <Badge variant="secondary" className="text-[11px]">
                      Hidden from search (noindex)
                    </Badge>
                  ) : null}
                </div>
                <div className="rounded-md border bg-background p-3.5 shadow-2xs">
                  <div className="truncate text-xs text-muted-foreground">
                    {SITE_DOMAIN}
                    {entry.path}
                  </div>
                  <div className="mt-1 line-clamp-1 text-base font-medium text-primary">
                    {previewTitle}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {previewDescription}
                  </p>
                </div>
              </section>

              <section className="space-y-4 rounded-lg border bg-card/50 p-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Search Metadata
                </h3>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="seo-meta-title">Meta Title</Label>
                    <span
                      className={cn(
                        "text-xs tabular-nums",
                        titleLength > MAX_TITLE_LENGTH
                          ? "font-medium text-destructive"
                          : titleLength > RECOMMENDED_TITLE_LENGTH
                            ? "font-medium text-primary"
                            : "text-muted-foreground",
                      )}
                    >
                      {titleLength}/{RECOMMENDED_TITLE_LENGTH} recommended, max{" "}
                      {MAX_TITLE_LENGTH}
                    </span>
                  </div>
                  <Input
                    id="seo-meta-title"
                    placeholder="Enter meta title"
                    disabled={!canManage || isBusy}
                    aria-invalid={Boolean(errors.metaTitle)}
                    {...register("metaTitle")}
                  />
                  {errors.metaTitle ? (
                    <p className="text-xs text-destructive">
                      {errors.metaTitle.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="seo-meta-description">
                      Meta Description
                    </Label>
                    <span
                      className={cn(
                        "text-xs tabular-nums",
                        descriptionLength > MAX_DESCRIPTION_LENGTH
                          ? "font-medium text-destructive"
                          : descriptionLength > RECOMMENDED_DESCRIPTION_LENGTH
                            ? "font-medium text-primary"
                            : "text-muted-foreground",
                      )}
                    >
                      {descriptionLength}/{RECOMMENDED_DESCRIPTION_LENGTH}{" "}
                      recommended, max {MAX_DESCRIPTION_LENGTH}
                    </span>
                  </div>
                  <Textarea
                    id="seo-meta-description"
                    rows={3}
                    placeholder="Enter meta description"
                    disabled={!canManage || isBusy}
                    aria-invalid={Boolean(errors.metaDescription)}
                    {...register("metaDescription")}
                  />
                  {errors.metaDescription ? (
                    <p className="text-xs text-destructive">
                      {errors.metaDescription.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="seo-canonical-url">Canonical URL</Label>
                  <Input
                    id="seo-canonical-url"
                    placeholder={`https://${SITE_DOMAIN}${entry.path}`}
                    disabled={!canManage || isBusy}
                    aria-invalid={Boolean(errors.canonicalUrl)}
                    {...register("canonicalUrl")}
                  />
                  {errors.canonicalUrl ? (
                    <p className="text-xs text-destructive">
                      {errors.canonicalUrl.message}
                    </p>
                  ) : null}
                </div>
              </section>

              <section className="space-y-4 rounded-lg border bg-card/50 p-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Open Graph & Social Preview
                </h3>

                <div className="space-y-1.5">
                  <Label htmlFor="seo-og-title">Open Graph Title</Label>
                  <Input
                    id="seo-og-title"
                    placeholder="Defaults to Meta Title"
                    disabled={!canManage || isBusy}
                    aria-invalid={Boolean(errors.ogTitle)}
                    {...register("ogTitle")}
                  />
                  {errors.ogTitle ? (
                    <p className="text-xs text-destructive">
                      {errors.ogTitle.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="seo-og-description">
                    Open Graph Description
                  </Label>
                  <Textarea
                    id="seo-og-description"
                    rows={2}
                    placeholder="Defaults to Meta Description"
                    disabled={!canManage || isBusy}
                    aria-invalid={Boolean(errors.ogDescription)}
                    {...register("ogDescription")}
                  />
                  {errors.ogDescription ? (
                    <p className="text-xs text-destructive">
                      {errors.ogDescription.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="seo-og-image-url">Open Graph Image URL</Label>
                  <Input
                    id="seo-og-image-url"
                    placeholder="https://example.com/og-image.jpg or /images/og.jpg"
                    disabled={!canManage || isBusy}
                    aria-invalid={Boolean(errors.ogImageUrl)}
                    {...register("ogImageUrl")}
                  />
                  {errors.ogImageUrl ? (
                    <p className="text-xs text-destructive">
                      {errors.ogImageUrl.message}
                    </p>
                  ) : null}

                  {trimmedOgImageUrl.length > 0 ? (
                    <div className="overflow-hidden rounded-lg border bg-muted/30">
                      {canPreviewImage ? (
                        <div className="relative aspect-[1.91/1] w-full max-w-md overflow-hidden bg-muted">
                          <Image
                            src={trimmedOgImageUrl}
                            alt={`Open Graph preview for ${entry.label}`}
                            fill
                            unoptimized
                            onError={handleImageError}
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 px-3 py-4 text-xs text-muted-foreground">
                          <LuImageOff
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            Unable to load image preview. Check that the URL or
                            path is valid and publicly accessible.
                          </span>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              </section>

              <section className="space-y-2 rounded-lg border bg-card/50 p-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="seo-no-index"
                    checked={effectiveNoIndex}
                    onCheckedChange={handleNoIndexChange}
                    disabled={entry.lockNoIndex || !canManage || isBusy}
                    className="mt-0.5"
                  />
                  <div className="space-y-1">
                    <Label
                      htmlFor="seo-no-index"
                      className={cn(
                        "flex items-center gap-1.5 text-sm font-medium",
                        entry.lockNoIndex || !canManage
                          ? "cursor-not-allowed opacity-80"
                          : "cursor-pointer",
                      )}
                    >
                      <span>Hide from search engines (noindex)</span>
                      {entry.lockNoIndex ? (
                        <LuLock
                          className="h-3.5 w-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                      ) : null}
                    </Label>
                    {entry.lockNoIndex ? (
                      <p className="text-xs text-muted-foreground">
                        Locked on for private and authentication routes.
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        When enabled, search engines will be instructed not to
                        index this route and it will be excluded from the
                        sitemap.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>

            <DialogFooter className="mx-0 mb-0 flex-col-reverse gap-2 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {canReset && entry.isCustomized ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleResetToDefault}
                    disabled={isBusy}
                    className="w-full border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive sm:w-auto"
                  >
                    {isResetting ? (
                      <LuLoaderCircle
                        className="mr-1.5 h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <LuRotateCcw
                        className="mr-1.5 h-4 w-4"
                        aria-hidden="true"
                      />
                    )}
                    Reset to Default
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseClick}
                  disabled={isBusy}
                >
                  {canManage ? "Cancel" : "Close"}
                </Button>
                {canManage ? (
                  <Button type="submit" disabled={isBusy}>
                    {isSaving ? (
                      <LuLoaderCircle
                        className="mr-1.5 h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : null}
                    Save Changes
                  </Button>
                ) : null}
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
