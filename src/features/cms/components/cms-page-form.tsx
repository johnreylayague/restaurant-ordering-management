"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuTriangleAlert,
  LuArrowLeft,
  LuExternalLink,
  LuFileText,
  LuGlobe,
  LuLoaderCircle,
  LuSave,
  LuSearch,
} from "react-icons/lu";
import { toast } from "sonner";
import { PageParentSelect } from "@/components/shared/page-parent-select";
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
import { normalizeSlug } from "@/features/cms/schemas/cms-page.schema";
import type { PageHierarchyItem } from "@/features/rbac/utils/page-hierarchy.utils";

export interface CmsPageInitialData {
  id: string;
  pageId: number;
  title: string;
  slug: string;
  heading: string;
  subtitle: string | null;
  body: string;
  metaTitle: string | null;
  metaDescription: string | null;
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
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [heading, setHeading] = useState(initialData?.heading ?? "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle ?? "");
  const [body, setBody] = useState(initialData?.body ?? "");
  const [metaTitle, setMetaTitle] = useState(initialData?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(
    initialData?.metaDescription ?? "",
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? false);
  const [parentIds, setParentIds] = useState<number[]>(
    initialData?.parentIds ?? [],
  );
  const [sortOrder, setSortOrder] = useState(
    String(initialData?.sortOrder ?? 0),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const isEditingPublishedSlug =
    mode === "edit" &&
    initialData?.isActive === true &&
    slug.trim() !== initialData.slug;

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugTouched) {
      setSlug(normalizeSlug(nextTitle));
    }
  }

  function handleSubmitCmsPage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const payload = {
      title,
      slug,
      heading,
      subtitle,
      body,
      metaTitle,
      metaDescription,
      isActive,
      parentIds,
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createCmsPageAction(payload)
          : await updateCmsPageAction(initialData!.id, payload);

      if (!result.success) {
        setFormError(result.error ?? "Failed to save page.");
        setFieldErrors(result.fieldErrors ?? {});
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
    });
  }

  return (
    <form onSubmit={handleSubmitCmsPage} className="space-y-6">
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
            Provide plain-text content, URL slug, and SEO meta tags for this
            customer page.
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

          <Select
            value={isActive ? "PUBLISHED" : "DRAFT"}
            onValueChange={(value) => {
              if (value === "DRAFT" || value === "PUBLISHED") {
                setIsActive(value === "PUBLISHED");
              }
            }}
          >
            <SelectTrigger
              className="w-44"
              aria-label="Page publication status"
            >
              <SelectValue>
                {isActive ? STATUS_LABELS.PUBLISHED : STATUS_LABELS.DRAFT}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">{STATUS_LABELS.DRAFT}</SelectItem>
              <SelectItem value="PUBLISHED">{STATUS_LABELS.PUBLISHED}</SelectItem>
            </SelectContent>
          </Select>

          <Button type="submit" disabled={isPending}>
            {isPending ? (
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
              <Label htmlFor="cms-title">Page Title (Admin &amp; Nav Label)</Label>
              <Input
                id="cms-title"
                value={title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="e.g. About Us"
                required
                maxLength={120}
              />
              {fieldErrors.title?.[0] ? (
                <p className="text-xs text-destructive">{fieldErrors.title[0]}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cms-slug">URL Slug</Label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 rounded-md border bg-muted px-2.5 py-2 text-xs font-medium text-muted-foreground">
                  /
                </span>
                <Input
                  id="cms-slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value);
                  }}
                  onBlur={() => setSlug((prev) => normalizeSlug(prev))}
                  placeholder="about-us or research/for_researchers/leo"
                  required
                  maxLength={254}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Public URL:{" "}
                <code className="font-mono text-foreground">
                  /{slug || "your-slug"}
                </code>
                {" Â· "}Built-in prefixes like /admin, /api, /menu, /orders, and
                /staff are reserved.
              </p>
              {fieldErrors.slug?.[0] ? (
                <p className="text-xs text-destructive">{fieldErrors.slug[0]}</p>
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
                <code>/{slug}</code>. Existing bookmarks to the old URL
                will return 404.
              </span>
            </div>
          ) : null}

          <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
            <PageParentSelect
              id="cms-parent-page"
              label="Parent Pages"
              pages={parentOptions}
              excludePageId={initialData?.pageId}
              value={parentIds}
              onChange={setParentIds}
              disabled={isPending}
              error={fieldErrors.parentIds?.[0]}
            />
            <div className="space-y-1.5">
              <Label htmlFor="cms-sort-order">Navigation Sort Order</Label>
              <Input
                id="cms-sort-order"
                type="number"
                min={0}
                max={9999}
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Published pages appear automatically in the customer header
                ordered by this number.
              </p>
              {fieldErrors.sortOrder?.[0] ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.sortOrder[0]}
                </p>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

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
            <Label htmlFor="cms-heading">Heading</Label>
            <Input
              id="cms-heading"
              value={heading}
              onChange={(event) => setHeading(event.target.value)}
              placeholder="e.g. About Our Kitchen"
              required
              maxLength={160}
            />
            {fieldErrors.heading?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.heading[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cms-subtitle">Subtitle (Optional)</Label>
            <Input
              id="cms-subtitle"
              value={subtitle}
              onChange={(event) => setSubtitle(event.target.value)}
              placeholder="e.g. Family recipes cooked fresh daily since 1998."
              maxLength={255}
            />
            {fieldErrors.subtitle?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.subtitle[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cms-body">Body</Label>
            <Textarea
              id="cms-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write your page content here..."
              rows={10}
              required
              maxLength={20000}
            />
            {fieldErrors.body?.[0] ? (
              <p className="text-xs text-destructive">{fieldErrors.body[0]}</p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuSearch className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <CardTitle>SEO Meta Tags</CardTitle>
              <CardDescription>
                Optional title and description used by search engines and link
                previews.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Label htmlFor="cms-meta-title">Meta Title (Optional)</Label>
            <Input
              id="cms-meta-title"
              value={metaTitle}
              onChange={(event) => setMetaTitle(event.target.value)}
              placeholder="Defaults to Page Heading if left blank"
              maxLength={160}
            />
            {fieldErrors.metaTitle?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.metaTitle[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cms-meta-description">
              Meta Description (Optional)
            </Label>
            <Textarea
              id="cms-meta-description"
              value={metaDescription}
              onChange={(event) => setMetaDescription(event.target.value)}
              placeholder="Short summary for Google search results (recommended 120â€“160 characters)."
              rows={3}
              maxLength={320}
            />
            {fieldErrors.metaDescription?.[0] ? (
              <p className="text-xs text-destructive">
                {fieldErrors.metaDescription[0]}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
