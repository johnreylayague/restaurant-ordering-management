"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuMapPin, LuPlus, LuSearchX, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import {
  createCustomerAddressAction,
  deleteCustomerAddressAction,
} from "@/features/customers/actions/address.actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AddressItem {
  id: number;
  label: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  isDefault: boolean;
}

export function AddressManager({
  addresses,
  hasActiveFilters = false,
}: {
  addresses: AddressItem[];
  hasActiveFilters?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [label, setLabel] = useState("Home");
  const [street, setStreet] = useState("");
  const [barangay, setBarangay] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("Metro Manila");

  function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createCustomerAddressAction({
          label,
          street,
          barangay,
          city,
          province,
          isDefault: addresses.length === 0,
        });
        toast.success("Address saved");
        setStreet("");
        setBarangay("");
        setCity("");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to save address");
      }
    });
  }

  function handleDeleteAddress(id: number) {
    startTransition(async () => {
      try {
        await deleteCustomerAddressAction(id);
        toast.success("Address removed");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete address");
      }
    });
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuMapPin className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <CardTitle className="text-base font-semibold">
                Saved Addresses
              </CardTitle>
              <CardDescription className="text-xs">
                Used for faster delivery checkout.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-5">
          {addresses.length === 0 ? (
            <EmptyState
              className="py-8"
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
                  : "Add a delivery address using the form to speed up checkout."
              }
              action={
                hasActiveFilters ? (
                  <Link
                    href="/customer/profile"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Clear filters
                  </Link>
                ) : undefined
              }
            />
          ) : (
            addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-start justify-between rounded-lg border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {addr.label} {addr.isDefault ? "(Default)" : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {addr.street}, {addr.barangay}, {addr.city}, {addr.province}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  disabled={isPending}
                  onClick={() => handleDeleteAddress(addr.id)}
                  aria-label={`Delete ${addr.label} address`}
                >
                  <LuTrash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuPlus className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <CardTitle className="text-base font-semibold">
                Add Delivery Address
              </CardTitle>
              <CardDescription className="text-xs">
                Save a new address for future orders.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleAddAddress} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="addr-label">
                Label <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="addr-label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="addr-street">
                Street Address <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="addr-street"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label htmlFor="addr-brgy">
                  Barangay <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="addr-brgy"
                  required
                  value={barangay}
                  onChange={(e) => setBarangay(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-city">
                  City <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="addr-city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-prov">
                  Province <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="addr-prov"
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" disabled={isPending}>
              <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Save Address
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
