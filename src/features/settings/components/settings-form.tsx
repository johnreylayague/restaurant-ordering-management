"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { updateRestaurantSettingsAction } from "@/features/settings/actions/settings.actions";
import {
  settingsFormSchema,
  type SettingsFormValues,
} from "@/features/settings/schemas/settings.schema";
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
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      taxRate: props.taxRate,
      taxInclusive: props.taxInclusive,
      defaultDeliveryFee: props.defaultDeliveryFee,
      allowNegativeStock: props.allowNegativeStock,
    },
  });

  async function onSubmit(values: SettingsFormValues) {
    try {
      await updateRestaurantSettingsAction(values);
      reset(values);
      toast.success("Settings updated");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    }
  }

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="text-base">Operational Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          {/* Numeric settings */}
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
                aria-invalid={Boolean(errors.taxRate)}
                aria-describedby={errors.taxRate ? "set-tax-error" : undefined}
                {...register("taxRate", { valueAsNumber: true })}
              />
              {errors.taxRate && (
                <p id="set-tax-error" className="text-xs text-destructive">
                  {errors.taxRate.message}
                </p>
              )}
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
                max="10000"
                aria-invalid={Boolean(errors.defaultDeliveryFee)}
                aria-describedby={
                  errors.defaultDeliveryFee ? "set-delivery-error" : undefined
                }
                {...register("defaultDeliveryFee", { valueAsNumber: true })}
              />
              {errors.defaultDeliveryFee && (
                <p id="set-delivery-error" className="text-xs text-destructive">
                  {errors.defaultDeliveryFee.message}
                </p>
              )}
            </div>
          </div>

          {/* Toggles */}
          <Controller
            control={control}
            name="taxInclusive"
            render={({ field }) => (
              <div className="flex items-center gap-2 text-sm">
                <Checkbox
                  id="set-tax-inclusive"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                />
                <Label htmlFor="set-tax-inclusive" className="font-normal">
                  Prices are VAT/tax inclusive
                </Label>
              </div>
            )}
          />

          <Controller
            control={control}
            name="allowNegativeStock"
            render={({ field }) => (
              <div className="flex items-center gap-2 text-sm">
                <Checkbox
                  id="set-negative-stock"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                />
                <Label htmlFor="set-negative-stock" className="font-normal">
                  Allow negative ingredient stock when accepting orders
                </Label>
              </div>
            )}
          />

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
