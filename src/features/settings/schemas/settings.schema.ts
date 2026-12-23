import { z } from "zod";

export const settingsFormSchema = z.object({
  taxRate: z
    .number({ message: "Tax rate must be a valid number." })
    .min(0, "Tax rate cannot be negative.")
    .max(50, "Tax rate must be at most 50%."),
  taxInclusive: z.boolean(),
  defaultDeliveryFee: z
    .number({ message: "Delivery fee must be a valid number." })
    .min(0, "Delivery fee cannot be negative.")
    .max(10000, "Delivery fee must be at most 10,000 PHP."),
  allowNegativeStock: z.boolean(),
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;
