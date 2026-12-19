import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";
import { getPublishedCmsPageBySlug } from "@/features/cms/services/cms-page.service";
import { getRouteMetadata } from "@/features/seo/services/seo.service";

export const dynamic = "force-dynamic";

interface CustomerCmsPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({
  params,
}: CustomerCmsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const slugPath = slug.join("/");
  const page = await getPublishedCmsPageBySlug(slugPath);

  if (!page) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }

  return getRouteMetadata(`/${slugPath}`, {
    title: page.metaTitle ?? page.heading,
    description: page.metaDescription ?? page.subtitle ?? undefined,
  });
}

export default async function CustomerCmsPage({
  params,
}: CustomerCmsPageProps) {
  const { slug } = await params;
  const slugPath = slug.join("/");
  const page = await getPublishedCmsPageBySlug(slugPath);

  if (!page) {
    notFound();
  }

  return (
    <article className="w-full space-y-6">
      <div className="space-y-2 border-b pb-6">
        <Link
          href="/"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "mb-2",
          })}
        >
          <LuArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {page.heading}
        </h1>
        {page.subtitle ? (
          <p className="text-lg text-muted-foreground">{page.subtitle}</p>
        ) : null}
      </div>

      <div className="whitespace-pre-line text-base leading-relaxed text-foreground">
        {page.body}
      </div>
    </article>
  );
}
