import { z } from "zod";

export type InventoryUnit = "G" | "KG" | "ML" | "L" | "PCS";

export const inventoryUnitSchema = z.enum(["G", "KG", "ML", "L", "PCS"]);

export const createInventoryFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  sku: z.string().trim().min(1, "SKU is required").max(60),
  unit: inventoryUnitSchema,
  currentStock: z.coerce.number().min(0, "Opening stock must be 0 or more"),
  reorderThreshold: z.coerce.number().min(0, "Reorder threshold must be 0 or more"),
});

export type CreateInventoryFormValues = z.input<typeof createInventoryFormSchema>;
export type CreateInventoryParsedValues = z.output<typeof createInventoryFormSchema>;

export const editInventoryFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  sku: z.string().trim().min(1, "SKU is required").max(60),
  unit: inventoryUnitSchema,
  reorderThreshold: z.coerce.number().min(0, "Reorder threshold must be 0 or more"),
});

export type EditInventoryFormValues = z.input<typeof editInventoryFormSchema>;
export type EditInventoryParsedValues = z.output<typeof editInventoryFormSchema>;
