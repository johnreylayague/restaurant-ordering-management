"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LuLoaderCircle, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteCmsPageAction } from "@/features/cms/actions/cms-page.actions";

interface CmsPageDeleteButtonProps {
  pageId: string;
  pageTitle: string;
  pageSlug: string;
}

export function CmsPageDeleteButton({
  pageId,
  pageTitle,
  pageSlug,
}: CmsPageDeleteButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDeleteCmsPage() {
    startTransition(async () => {
      const result = await deleteCmsPageAction(pageId);
      if (!result.success) {
        toast.error(result.error ?? "Failed to delete page.");
        return;
      }
      toast.success(`Deleted "${pageTitle}".`);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            size="sm"
            aria-label={`Delete ${pageTitle}`}
          >
            <LuTrash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Delete
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete CMS Page</DialogTitle>
          <DialogDescription>
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-foreground">{pageTitle}</span> (
            <code className="text-xs">/{pageSlug}</code>)? This action
            cannot be undone and the public URL will immediately return 404.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDeleteCmsPage}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <LuLoaderCircle
                  className="mr-2 h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                Deleting...
              </>
            ) : (
              "Delete Page"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
