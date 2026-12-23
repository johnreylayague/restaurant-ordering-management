"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LuCheck,
  LuMapPin,
  LuPencil,
  LuPlus,
  LuSearchX,
  LuStar,
  LuTrash2,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  createCustomerAddressAction,
  deleteCustomerAddressAction,
  setDefaultCustomerAddressAction,
  updateCustomerAddressAction,
} from "@/features/customers/actions/address.actions";
import {
  addressSchema,
  type CustomerAddressInput,
} from "@/features/customers/schemas/customer-profile.schema";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface AddressItem {
  id: number;
  label: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  postalCode?: string | null;
  deliveryNotes?: string | null;
  isDefault: boolean;
}

type AddressFormValues = Omit<CustomerAddressInput, "isDefault"> & {
  isDefault: boolean;
};

function getInitialFormValues(hasAddresses: boolean): AddressFormValues {
  return {
    label: "Home",
    street: "",
    barangay: "",
    city: "",
    province: "Metro Manila",
    postalCode: "",
    deliveryNotes: "",
    isDefault: !hasAddresses,
  };
}

function formatAddress(addr: AddressItem): string {
  const base = `${addr.street}, ${addr.barangay}, ${addr.city}, ${addr.province}`;
  return addr.postalCode ? `${base} ${addr.postalCode}` : base;
}

export function AddressManager({
  addresses,
  hasActiveFilters = false,
}: {
  addresses: AddressItem[];
  hasActiveFilters?: boolean;
}) {
  const router = useRouter();
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [, startDefaultTransition] = useTransition();

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [defaultingId, setDefaultingId] = useState<number | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressItem | null>(null);

  const [deletingAddress, setDeletingAddress] = useState<AddressItem | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: getInitialFormValues(addresses.length > 0),
  });

  function openAddDialog() {
    setEditingAddress(null);
    reset(getInitialFormValues(addresses.length > 0));
    setFormOpen(true);
  }

  function openEditDialog(addr: AddressItem) {
    setEditingAddress(addr);
    reset({
      label: addr.label,
      street: addr.street,
      barangay: addr.barangay,
      city: addr.city,
      province: addr.province,
      postalCode: addr.postalCode ?? "",
      deliveryNotes: addr.deliveryNotes ?? "",
      isDefault: addr.isDefault,
    });
    setFormOpen(true);
  }

  function onSubmit(values: AddressFormValues) {
    const payload = {
      label: values.label,
      street: values.street,
      barangay: values.barangay,
      city: values.city,
      province: values.province,
      postalCode: values.postalCode?.trim() || null,
      deliveryNotes: values.deliveryNotes?.trim() || null,
      isDefault: Boolean(values.isDefault),
    };

    startSaveTransition(async () => {
      try {
        if (editingAddress) {
          await updateCustomerAddressAction(editingAddress.id, payload);
          toast.success("Address updated");
        } else {
          await createCustomerAddressAction(payload);
          toast.success("Address saved");
        }
        setFormOpen(false);
        setEditingAddress(null);
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to save address",
        );
      }
    });
  }

  function handleSetDefault(addr: AddressItem) {
    setDefaultingId(addr.id);
    startDefaultTransition(async () => {
      try {
        await setDefaultCustomerAddressAction(addr.id);
        toast.success(`${addr.label} set as default`);
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to update default address",
        );
      } finally {
        setDefaultingId(null);
      }
    });
  }

  function handleConfirmDelete() {
    if (!deletingAddress) return;
    const targetId = deletingAddress.id;

    startDeleteTransition(async () => {
      try {
        await deleteCustomerAddressAction(targetId);
        setSelectedAddressId((prev) => (prev === targetId ? null : prev));
        setDeletingAddress(null);
        toast.success("Address removed");
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to delete address",
        );
      }
    });
  }

  function handleSelectAddress(id: number) {
    setSelectedAddressId((prev) => (prev === id ? null : id));
  }

  return (
    <>
      <Card>
        {/* Header */}
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuMapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <CardTitle className="text-base font-semibold">
                  Saved Addresses
                </CardTitle>
                <CardDescription className="text-xs">
                  Select a saved address or manage your delivery locations.
                </CardDescription>
              </div>
            </div>
            <Button type="button" onClick={openAddDialog}>
              <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Address
            </Button>
          </div>
        </CardHeader>

        {/* Address list */}
        <CardContent className="space-y-3 pt-5">
          {addresses.length === 0 ? (
            <EmptyState
              className="py-10"
              icon={
                hasActiveFilters ? (
                  <LuSearchX className="h-6 w-6" />
                ) : (
                  <LuMapPin className="h-6 w-6" />
                )
              }
              title={
                hasActiveFilters
                  ? "No matching addresses"
                  : "No saved addresses yet"
              }
              description={
                hasActiveFilters
                  ? "No saved addresses match your current search or filter."
                  : "Add a delivery address to speed up checkout."
              }
              action={
                hasActiveFilters ? (
                  <Link
                    href="/customer/profile"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Clear filters
                  </Link>
                ) : (
                  <Button type="button" onClick={openAddDialog}>
                    <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    Add Address
                  </Button>
                )
              }
            />
          ) : (
            addresses.map((addr) => {
              const isSelected = selectedAddressId === addr.id;
              const isSettingDefault = defaultingId === addr.id;

              return (
                <div
                  key={addr.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectAddress(addr.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectAddress(addr.id);
                    }
                  }}
                  className={cn(
                    "flex cursor-pointer flex-col gap-3 rounded-lg border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-start sm:justify-between",
                    isSelected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border bg-card hover:border-primary/40 hover:bg-muted/20",
                  )}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <Badge variant="default" className="gap-1">
                          <LuStar className="h-3 w-3" aria-hidden="true" />
                          Default
                        </Badge>
                      )}
                      {isSelected && (
                        <Badge variant="secondary" className="gap-1">
                          <LuCheck className="h-3 w-3" aria-hidden="true" />
                          Selected
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatAddress(addr)}
                    </p>
                    {addr.deliveryNotes && (
                      <p className="text-xs text-muted-foreground">
                        Notes: {addr.deliveryNotes}
                      </p>
                    )}
                  </div>

                  {/* Row actions */}
                  <div
                    className="flex flex-wrap items-center gap-2 sm:shrink-0"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    {!addr.isDefault && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSettingDefault}
                        onClick={() => handleSetDefault(addr)}
                      >
                        <LuStar className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                        {isSettingDefault ? "Setting..." : "Set as default"}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(addr)}
                      aria-label={`Edit ${addr.label} address`}
                    >
                      <LuPencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
                      onClick={() => setDeletingAddress(addr)}
                      aria-label={`Delete ${addr.label} address`}
                    >
                      <LuTrash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingAddress(null);
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {editingAddress ? (
                  <LuPencil className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <LuPlus className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div>
                <DialogTitle>
                  {editingAddress ? "Edit Delivery Address" : "Add Delivery Address"}
                </DialogTitle>
                <DialogDescription>
                  {editingAddress
                    ? "Update the details for this saved address."
                    : "Save a new address for faster delivery checkout."}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form
            id="address-form"
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-1 flex-col overflow-hidden"
            noValidate
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Address fields */}
              <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                <div className="space-y-1.5">
                  <Label htmlFor="addr-label">
                    Label{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="addr-label"
                    placeholder="e.g. Home, Office"
                    aria-invalid={Boolean(errors.label)}
                    aria-describedby={
                      errors.label ? "addr-label-error" : undefined
                    }
                    {...register("label")}
                  />
                  {errors.label && (
                    <p
                      id="addr-label-error"
                      className="text-xs text-destructive"
                    >
                      {errors.label.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="addr-street">
                    Street Address{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="addr-street"
                    placeholder="House/Unit No., Building, Street"
                    aria-invalid={Boolean(errors.street)}
                    aria-describedby={
                      errors.street ? "addr-street-error" : undefined
                    }
                    {...register("street")}
                  />
                  {errors.street && (
                    <p
                      id="addr-street-error"
                      className="text-xs text-destructive"
                    >
                      {errors.street.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="addr-barangay">
                      Barangay{" "}
                      <span className="text-destructive" aria-hidden="true">
                        *
                      </span>
                    </Label>
                    <Input
                      id="addr-barangay"
                      aria-invalid={Boolean(errors.barangay)}
                      aria-describedby={
                        errors.barangay ? "addr-barangay-error" : undefined
                      }
                      {...register("barangay")}
                    />
                    {errors.barangay && (
                      <p
                        id="addr-barangay-error"
                        className="text-xs text-destructive"
                      >
                        {errors.barangay.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="addr-city">
                      City{" "}
                      <span className="text-destructive" aria-hidden="true">
                        *
                      </span>
                    </Label>
                    <Input
                      id="addr-city"
                      aria-invalid={Boolean(errors.city)}
                      aria-describedby={
                        errors.city ? "addr-city-error" : undefined
                      }
                      {...register("city")}
                    />
                    {errors.city && (
                      <p
                        id="addr-city-error"
                        className="text-xs text-destructive"
                      >
                        {errors.city.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="addr-province">
                      Province{" "}
                      <span className="text-destructive" aria-hidden="true">
                        *
                      </span>
                    </Label>
                    <Input
                      id="addr-province"
                      aria-invalid={Boolean(errors.province)}
                      aria-describedby={
                        errors.province ? "addr-province-error" : undefined
                      }
                      {...register("province")}
                    />
                    {errors.province && (
                      <p
                        id="addr-province-error"
                        className="text-xs text-destructive"
                      >
                        {errors.province.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="addr-postal">Postal Code</Label>
                  <Input
                    id="addr-postal"
                    placeholder="Optional"
                    aria-invalid={Boolean(errors.postalCode)}
                    aria-describedby={
                      errors.postalCode ? "addr-postal-error" : undefined
                    }
                    {...register("postalCode")}
                  />
                  {errors.postalCode && (
                    <p
                      id="addr-postal-error"
                      className="text-xs text-destructive"
                    >
                      {errors.postalCode.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="addr-notes">Delivery Notes</Label>
                  <Textarea
                    id="addr-notes"
                    rows={3}
                    placeholder="Landmarks, gate code, or rider instructions (optional)"
                    aria-invalid={Boolean(errors.deliveryNotes)}
                    aria-describedby={
                      errors.deliveryNotes ? "addr-notes-error" : undefined
                    }
                    {...register("deliveryNotes")}
                  />
                  {errors.deliveryNotes && (
                    <p
                      id="addr-notes-error"
                      className="text-xs text-destructive"
                    >
                      {errors.deliveryNotes.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Controller
                    name="isDefault"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        id="addr-default"
                        checked={Boolean(field.value)}
                        onCheckedChange={(checked) =>
                          field.onChange(Boolean(checked))
                        }
                      />
                    )}
                  />
                  <Label
                    htmlFor="addr-default"
                    className="cursor-pointer font-normal"
                  >
                    Set as default address
                  </Label>
                </div>
              </div>
            </div>

            <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving
                  ? "Saving..."
                  : editingAddress
                    ? "Save Changes"
                    : "Save Address"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingAddress)}
        onOpenChange={(open) => {
          if (!open) setDeletingAddress(null);
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <LuTrash2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <DialogTitle>Delete Address</DialogTitle>
                <DialogDescription>
                  This action cannot be undone.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="px-6 py-5 text-sm text-muted-foreground">
            {deletingAddress && (
              <p>
                Are you sure you want to remove{" "}
                <span className="font-semibold text-foreground">
                  {deletingAddress.label}
                </span>
                ? ({formatAddress(deletingAddress)})
              </p>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeletingAddress(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? "Deleting..." : "Delete Address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
