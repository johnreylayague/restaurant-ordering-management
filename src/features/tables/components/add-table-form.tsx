"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LuPlus } from "react-icons/lu";
import { toast } from "sonner";
import { createDiningTableAction } from "@/features/tables/actions/table.actions";
import {
  addTableSchema,
  type AddTableFormValues,
} from "@/features/tables/schemas/table.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AddTableForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddTableFormValues>({
    resolver: zodResolver(addTableSchema),
    defaultValues: {
      tableNumber: "",
      capacity: 4,
      zone: "Main Hall",
    },
  });

  async function onSubmit(values: AddTableFormValues) {
    try {
      await createDiningTableAction({
        tableNumber: values.tableNumber,
        capacity: values.capacity,
        zone: values.zone || null,
      });
      toast.success(`Table ${values.tableNumber} created`);
      reset({
        tableNumber: "",
        capacity: values.capacity,
        zone: values.zone ?? "",
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create table");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add Dining Table</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-wrap items-start gap-3"
          noValidate
        >
          <div className="space-y-1">
            <Label htmlFor="tbl-num">
              Table Number <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="tbl-num"
              placeholder="T-05"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.tableNumber)}
              aria-describedby={errors.tableNumber ? "tbl-num-error" : undefined}
              {...register("tableNumber")}
            />
            {errors.tableNumber && (
              <p id="tbl-num-error" className="text-xs text-destructive">
                {errors.tableNumber.message}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="tbl-cap">
              Capacity <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="tbl-cap"
              type="number"
              min={1}
              max={50}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.capacity)}
              aria-describedby={errors.capacity ? "tbl-cap-error" : undefined}
              {...register("capacity", { valueAsNumber: true })}
            />
            {errors.capacity && (
              <p id="tbl-cap-error" className="text-xs text-destructive">
                {errors.capacity.message}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="tbl-zone">Zone</Label>
            <Input
              id="tbl-zone"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.zone)}
              aria-describedby={errors.zone ? "tbl-zone-error" : undefined}
              {...register("zone")}
            />
            {errors.zone && (
              <p id="tbl-zone-error" className="text-xs text-destructive">
                {errors.zone.message}
              </p>
            )}
          </div>
          <Button type="submit" disabled={isSubmitting} className="mt-5">
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {isSubmitting ? "Adding..." : "Add Table"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
