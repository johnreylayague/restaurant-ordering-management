"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { LuLoaderCircle, LuLock, LuUser } from "react-icons/lu";
import {
  updateCustomerProfileSchema,
  type UpdateCustomerProfileInput,
} from "@/features/customers/schemas/customer-profile.schema";
import { updateCustomerProfileAction } from "@/features/customers/actions/customer-profile.actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ProfileDetailsFormProps {
  initialName: string;
  initialEmail: string;
  initialPhone: string;
}

export function ProfileDetailsForm({
  initialName,
  initialEmail,
  initialPhone,
}: ProfileDetailsFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateCustomerProfileInput>({
    resolver: zodResolver(updateCustomerProfileSchema),
    defaultValues: {
      name: initialName,
      phone: initialPhone,
    },
  });

  async function onSubmit(values: UpdateCustomerProfileInput) {
    const result = await updateCustomerProfileAction(values);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    reset(result.data);
    toast.success("Profile updated.");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="border-b bg-muted/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuUser className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-base font-semibold">
              Account Details
            </CardTitle>
            <CardDescription className="text-xs">
              Update your display name and contact phone number.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <CardContent className="space-y-4 pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">
                Name{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Input
                id="profile-name"
                type="text"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "profile-name-error" : undefined}
                {...register("name")}
              />
              {errors.name && (
                <p
                  id="profile-name-error"
                  className="text-xs text-destructive"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-phone">Phone</Label>
              <Input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                placeholder="e.g. +63 917 123 4567"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "profile-phone-error" : undefined
                }
                {...register("phone")}
              />
              {errors.phone && (
                <p
                  id="profile-phone-error"
                  className="text-xs text-destructive"
                >
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <div className="relative">
              <LuLock
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="profile-email"
                type="email"
                value={initialEmail}
                disabled
                readOnly
                className="pl-9"
                aria-describedby="profile-email-help"
              />
            </div>
            <p
              id="profile-email-help"
              className="text-xs text-muted-foreground"
            >
              Email cannot be changed here. Contact an administrator if you need
              to update your email address.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end border-t bg-muted/20 py-4">
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting && (
              <LuLoaderCircle
                className="mr-2 h-4 w-4 animate-spin"
                aria-hidden="true"
              />
            )}
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
