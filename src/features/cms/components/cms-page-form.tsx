"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LuTriangleAlert,
  LuArrowLeft,
  LuExternalLink,
  LuFileText,
  LuGlobe,
  LuLoaderCircle,
  LuSave,
} from "react-icons/lu";
import { toast } from "sonner";
import { PageParentSelect } from "@/features/rbac/components/page-parent-select";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createCmsPageAction,
  updateCmsPageAction,
} from "@/features/cms/actions/cms-page.actions";
import {
  cmsPageInputSchema,
  normalizeSlug,
  type CmsPageFormValues,
  type CmsPageValidatedInput,
} from "@/features/cms/schemas/cms-page.schema";
import type { PageHierarchyItem } from "@/features/rbac/utils/page-hierarchy.utils";

export interface CmsPageInitialData {
  id: number;
  pageId: number;
  title: string;
  slug: string;
  heading: string;
  subtitle: string | null;
  body: string;
  isActive: boolean;
  parentIds: number[];
  sortOrder: number;
}

interface CmsPageFormProps {
  mode: "create" | "edit";
  initialData?: CmsPageInitialData;
  parentOptions: PageHierarchyItem[];
}

const STATUS_LABELS = {
  DRAFT: "Draft (Hidden)",
  PUBLISHED: "Published (Live)",
} as const;

export function CmsPageForm({
  mode,
  initialData,
  parentOptions,
}: CmsPageFormProps) {
  const router = useRouter();
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CmsPageFormValues, unknown, CmsPageValidatedInput>({
    resolver: zodResolver(cmsPageInputSchema) as Resolver<
      CmsPageFormValues,
      unknown,
      CmsPageValidatedInput
    >,
    defaultValues: {
      title: initialData?.title ?? "",
      slug: initialData?.slug ?? "",
      heading: initialData?.heading ?? "",
      subtitle: initialData?.subtitle ?? "",
      body: initialData?.body ?? "",
      isActive: initialData?.isActive ?? false,
      parentIds: initialData?.parentIds ?? [],
      sortOrder: initialData?.sortOrder ?? 0,
    },
  });

  const slugValue = watch("slug") ?? "";
  const titleRegister = register("title");
  const slugRegister = register("slug");

  const isEditingPublishedSlug =
    mode === "edit" &&
    initialData?.isActive === true &&
    slugValue.trim() !== initialData.slug;

  async function onSubmit(values: CmsPageValidatedInput) {
    setFormError(null);

    const payload = {
      ...values,
      subtitle: values.subtitle ?? "",
    };

    const result =
      mode === "create"
        ? await createCmsPageAction(payload)
        : await updateCmsPageAction(initialData!.id, payload);

    if (!result.success) {
      setFormError(result.error ?? "Failed to save page.");
      if (result.fieldErrors) {
        for (const [key, messages] of Object.entries(result.fieldErrors)) {
          const message = messages?.[0];
          if (message) {
            setError(key as keyof CmsPageFormValues, {
              type: "server",
              message,
            });
          }
        }
      }
      toast.error(result.error ?? "Failed to save page.");
      return;
    }

    toast.success(
      mode === "create"
        ? "CMS page created successfully."
        : "CMS page updated successfully.",
    );
    router.push("/admin/pages");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {/* Header */}
      <div className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/admin/pages"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to CMS Pages
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {mode === "create" ? "Create CMS Page" : `Edit: ${initialData?.title}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            Provide plain-text content and URL slug for this customer page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "edit" && initialData?.isActive ? (
            <Link
              href={`/${initialData.slug}`}
              target="_blank"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <LuExternalLink className="mr-1.5 h-4 w-4" aria-hidden="true" />
              View Live
            </Link>
          ) : null}

          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <Select
                value={field.value ? "PUBLISHED" : "DRAFT"}
                onValueChange={(value) => {
                  if (value === "DRAFT" || value === "PUBLISHED") {
                    field.onChange(value === "PUBLISHED");
                  }
                }}
              >
                <SelectTrigger
                  className="w-44"
                  aria-label="Page publication status"
                >
                  <SelectValue>
                    {field.value ? STATUS_LABELS.PUBLISHED : STATUS_LABELS.DRAFT}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">{STATUS_LABELS.DRAFT}</SelectItem>
                  <SelectItem value="PUBLISHED">
                    {STATUS_LABELS.PUBLISHED}
                  </SelectItem>
                </SelectContent>
              </Select>
            )}
          />

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <LuLoaderCircle
                  className="mr-2 h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                Saving...
              </>
            ) : (
              <>
                <LuSave className="mr-2 h-4 w-4" aria-hidden="true" />
                Save Page
              </>
            )}
          </Button>
        </div>
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {formError}
        </div>
      ) : null}

      {/* URL & Navigation */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuGlobe className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <CardTitle>URL &amp; Navigation</CardTitle>
              <CardDescription>
                Configure the public URL path and where this page appears on the
                storefront.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cms-title">
                Page Title (Admin &amp; Nav Label){" "}
                <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="cms-title"
                placeholder="e.g. About Us"
                maxLength={120}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "cms-title-error" : undefined}
                {...titleRegister}
                onChange={(event) => {
                  titleRegister.onChange(event);
                  if (!slugTouched) {
                    setValue("slug", normalizeSlug(event.target.value), {
                      shouldDirty: true,
                    });
                  }
                }}
              />
              {errors.title?.message ? (
                <p id="cms-title-error" className="text-xs text-destructive">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cms-slug">
                URL Slug <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 rounded-md border bg-muted px-2.5 py-2 text-xs font-medium text-muted-foreground">
                  /
                </span>
                <Input
                  id="cms-slug"
                  placeholder="about-us or research/for_researchers/leo"
                  maxLength={254}
                  aria-invalid={Boolean(errors.slug)}
                  aria-describedby={
                    errors.slug ? "cms-slug-help cms-slug-error" : "cms-slug-help"
                  }
                  {...slugRegister}
                  onChange={(event) => {
                    setSlugTouched(true);
                    slugRegister.onChange(event);
                  }}
                  onBlur={(event) => {
                    slugRegister.onBlur(event);
                    setValue("slug", normalizeSlug(event.target.value), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                />
              </div>
              <p id="cms-slug-help" className="text-xs text-muted-foreground">
                Public URL:{" "}
                <code className="font-mono text-foreground">
                  /{slugValue || "your-slug"}
                </code>
                {" · "}Built-in prefixes like /admin, /api, /menu, /orders, and
                /staff are reserved.
              </p>
              {errors.slug?.message ? (
                <p id="cms-slug-error" className="text-xs text-destructive">
                  {errors.slug.message}
                </p>
              ) : null}
            </div>
          </div>

          {isEditingPublishedSlug ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-300"
            >
              <LuTriangleAlert
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>
                Changing the slug of a published page will change its public URL
                from <code>/{initialData?.slug}</code> to{" "}
                <code>/{slugValue}</code>. Existing bookmarks to the old URL
                will return 404.
              </span>
            </div>
          ) : null}

          <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="parentIds"
              render={({ field }) => (
                <PageParentSelect
                  id="cms-parent-page"
                  label="Parent Pages"
                  pages={parentOptions}
                  excludePageId={initialData?.pageId}
                  value={field.value ?? []}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  error={errors.parentIds?.message}
                />
              )}
            />
            <div className="space-y-1.5">
              <Label htmlFor="cms-sort-order">Navigation Sort Order</Label>
              <Input
                id="cms-sort-order"
                type="number"
                min={0}
                max={9999}
                aria-invalid={Boolean(errors.sortOrder)}
                aria-describedby={
                  errors.sortOrder
                    ? "cms-sort-order-help cms-sort-order-error"
                    : "cms-sort-order-help"
                }
                {...register("sortOrder")}
              />
              <p
                id="cms-sort-order-help"
                className="text-xs text-muted-foreground"
              >
                Published pages appear automatically in the customer header
                ordered by this number.
              </p>
              {errors.sortOrder?.message ? (
                <p id="cms-sort-order-error" className="text-xs text-destructive">
                  {errors.sortOrder.message}
                </p>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Page Content */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuFileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <CardTitle>Page Content (Plain Text)</CardTitle>
              <CardDescription>
                Line breaks in the body are preserved automatically on the
                customer page.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Label htmlFor="cms-heading">
              Heading <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="cms-heading"
              placeholder="e.g. About Our Kitchen"
              maxLength={160}
              aria-invalid={Boolean(errors.heading)}
              aria-describedby={
                errors.heading ? "cms-heading-error" : undefined
              }
              {...register("heading")}
            />
            {errors.heading?.message ? (
              <p id="cms-heading-error" className="text-xs text-destructive">
                {errors.heading.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cms-subtitle">Subtitle (Optional)</Label>
            <Input
              id="cms-subtitle"
              placeholder="e.g. Family recipes cooked fresh daily since 1998."
              maxLength={255}
              aria-invalid={Boolean(errors.subtitle)}
              aria-describedby={
                errors.subtitle ? "cms-subtitle-error" : undefined
              }
              {...register("subtitle")}
            />
            {errors.subtitle?.message ? (
              <p id="cms-subtitle-error" className="text-xs text-destructive">
                {errors.subtitle.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cms-body">
              Body <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Textarea
              id="cms-body"
              placeholder="Write your page content here..."
              rows={10}
              maxLength={20000}
              aria-invalid={Boolean(errors.body)}
              aria-describedby={errors.body ? "cms-body-error" : undefined}
              {...register("body")}
            />
            {errors.body?.message ? (
              <p id="cms-body-error" className="text-xs text-destructive">
                {errors.body.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
