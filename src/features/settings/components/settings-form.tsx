"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateRestaurantSettingsAction } from "@/features/settings/actions/settings.actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SettingsFormProps {
  taxRate: number;
  taxInclusive: boolean;
  defaultDeliveryFee: number;
  allowNegativeStock: boolean;
}

export function SettingsForm(props: SettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [taxRate, setTaxRate] = useState(String(props.taxRate));
  const [taxInclusive, setTaxInclusive] = useState(props.taxInclusive);
  const [defaultDeliveryFee, setDefaultDeliveryFee] = useState(
    String(props.defaultDeliveryFee),
  );
  const [allowNegativeStock, setAllowNegativeStock] = useState(
    props.allowNegativeStock,
  );

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await updateRestaurantSettingsAction({
          taxRate: Number(taxRate),
          taxInclusive,
          defaultDeliveryFee: Number(defaultDeliveryFee),
          allowNegativeStock,
        });
        toast.success("Settings updated");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to save settings");
      }
    });
  }

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-base">Operational Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="set-tax">
                Tax Rate (%) <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="set-tax"
                type="number"
                step="0.01"
                min="0"
                max="50"
                required
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-delivery">
                Default Delivery Fee (PHP) <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="set-delivery"
                type="number"
                step="0.01"
                min="0"
                required
                value={defaultDeliveryFee}
                onChange={(e) => setDefaultDeliveryFee(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Checkbox
              id="set-tax-inclusive"
              checked={taxInclusive}
              onCheckedChange={(checked) => setTaxInclusive(Boolean(checked))}
            />
            <Label htmlFor="set-tax-inclusive" className="font-normal">
              Prices are VAT/tax inclusive
            </Label>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Checkbox
              id="set-negative-stock"
              checked={allowNegativeStock}
              onCheckedChange={(checked) =>
                setAllowNegativeStock(Boolean(checked))
              }
            />
            <Label htmlFor="set-negative-stock" className="font-normal">
              Allow negative ingredient stock when accepting orders
            </Label>
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
