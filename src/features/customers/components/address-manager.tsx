"use client";

import { useEffect, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LuCheck,
  LuExternalLink,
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
import { PhAddressSelect } from "@/features/customers/components/ph-address-select";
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

const AddressMapPicker = dynamic(
  () =>
    import("./address-map-picker").then((mod) => ({
      default: mod.AddressMapPicker,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-lg border bg-muted/30 text-sm text-muted-foreground">
        Loading map...
      </div>
    ),
  },
);

export interface AddressItem {
  id: number;
  label: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  postalCode?: string | null;
  deliveryNotes?: string | null;
  latitude?: number | null;
  longitude?: number | null;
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
    province: "",
    postalCode: "",
    deliveryNotes: "",
    latitude: null,
    longitude: null,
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
  const [mapCenter, setMapCenter] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [editingAddress, setEditingAddress] = useState<AddressItem | null>(null);

  const [deletingAddress, setDeletingAddress] = useState<AddressItem | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: getInitialFormValues(addresses.length > 0),
  });

  const watchedProvince = useWatch({ control, name: "province" }) ?? "";
  const watchedCity = useWatch({ control, name: "city" }) ?? "";
  const watchedBarangay = useWatch({ control, name: "barangay" }) ?? "";
  const watchedLatitude = useWatch({ control, name: "latitude" }) ?? null;
  const watchedLongitude = useWatch({ control, name: "longitude" }) ?? null;
  const hasCompleteAddress = Boolean(
    watchedProvince.trim() && watchedCity.trim() && watchedBarangay.trim(),
  );
  const hasPin = watchedLatitude !== null && watchedLongitude !== null;
  const showMapPicker = formOpen && (hasCompleteAddress || hasPin);

  useEffect(() => {
    if (!formOpen || !hasCompleteAddress || hasPin) {
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams({
      province: watchedProvince.trim(),
      city: watchedCity.trim(),
      barangay: watchedBarangay.trim(),
    });

    fetch(`/api/locations/geocode?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { latitude?: number; longitude?: number } | null) => {
        if (
          data &&
          typeof data.latitude === "number" &&
          typeof data.longitude === "number"
        ) {
          setMapCenter({ latitude: data.latitude, longitude: data.longitude });
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [formOpen, hasCompleteAddress, hasPin, watchedProvince, watchedCity, watchedBarangay]);

  function handleProvinceChange(value: string) {
    setValue("province", value, { shouldValidate: true });
  }

  function handleCityChange(value: string) {
    setValue("city", value, { shouldValidate: true });
  }

  function handleBarangayChange(value: string) {
    setValue("barangay", value, { shouldValidate: true });
  }

  function handleCoordinatesChange(lat: number | null, lng: number | null) {
    setValue("latitude", lat, { shouldValidate: true });
    setValue("longitude", lng, { shouldValidate: true });
  }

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
      latitude: addr.latitude ?? null,
      longitude: addr.longitude ?? null,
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
      latitude: values.latitude ?? null,
      longitude: values.longitude ?? null,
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
                      {addr.latitude != null && addr.longitude != null && (
                        <Badge variant="outline" className="gap-1">
                          <LuMapPin className="h-3 w-3" aria-hidden="true" />
                          Pinned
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
                    {addr.latitude != null && addr.longitude != null && (
                      <a
                        href={`https://www.google.com/maps?q=${addr.latitude},${addr.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 pt-0.5 text-xs font-medium text-primary hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <LuExternalLink className="h-3 w-3" aria-hidden="true" />
                        Open in Google Maps
                      </a>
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
                <div className="rounded-md border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Service Area:</span>{" "}
                  We currently deliver to selected barangays in Cebu City, Mandaue, Lapu-Lapu, and Talisay.
                </div>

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

                <PhAddressSelect
                  province={watchedProvince}
                  city={watchedCity}
                  barangay={watchedBarangay}
                  onProvinceChange={handleProvinceChange}
                  onCityChange={handleCityChange}
                  onBarangayChange={handleBarangayChange}
                  provinceError={errors.province?.message}
                  cityError={errors.city?.message}
                  barangayError={errors.barangay?.message}
                />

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

              {showMapPicker ? (
                <AddressMapPicker
                  key={editingAddress?.id ?? "new-address-map"}
                  latitude={watchedLatitude}
                  longitude={watchedLongitude}
                  initialCenter={mapCenter}
                  onChange={handleCoordinatesChange}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/20 px-4 py-8 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <LuMapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    Map Pin (Optional)
                  </p>
                  <p className="max-w-xs text-xs text-muted-foreground">
                    Select your province, city/municipality, and barangay first
                    to open the map and pin your exact delivery spot.
                  </p>
                </div>
              )}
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
