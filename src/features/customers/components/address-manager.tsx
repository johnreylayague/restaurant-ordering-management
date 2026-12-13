"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import {
  createCustomerAddressAction,
  deleteCustomerAddressAction,
} from "@/features/customers/actions/address.actions";
import { Button } from "@/components/ui/button";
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

export function AddressManager({ addresses }: { addresses: AddressItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [label, setLabel] = useState("Home");
  const [street, setStreet] = useState("");
  const [barangay, setBarangay] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("Metro Manila");

  function handleAdd(e: React.FormEvent) {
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

  function handleDelete(id: number) {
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
        <CardHeader>
          <CardTitle className="text-base">Saved Addresses</CardTitle>
          <CardDescription>Used for faster delivery checkout.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved addresses yet.</p>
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
                  onClick={() => handleDelete(addr.id)}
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
        <CardHeader>
          <CardTitle className="text-base">Add Delivery Address</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="addr-label">Label</Label>
              <Input
                id="addr-label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="addr-street">Street Address</Label>
              <Input
                id="addr-street"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label htmlFor="addr-brgy">Barangay</Label>
                <Input
                  id="addr-brgy"
                  required
                  value={barangay}
                  onChange={(e) => setBarangay(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-city">City</Label>
                <Input
                  id="addr-city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-prov">Province</Label>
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
