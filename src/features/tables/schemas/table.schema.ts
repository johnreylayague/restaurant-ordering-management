import { z } from "zod";

export const addTableSchema = z.object({
  tableNumber: z
    .string()
    .trim()
    .min(1, "Table number is required")
    .max(30, "Table number must be 30 characters or less"),
  capacity: z
    .number({ message: "Capacity must be a number" })
    .int("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .max(50, "Capacity must be 50 or less"),
  zone: z
    .string()
    .trim()
    .max(60, "Zone must be 60 characters or less")
    .optional(),
});

export type AddTableFormValues = z.infer<typeof addTableSchema>;

export const editTableSchema = z.object({
  tableNumber: z
    .string()
    .trim()
    .min(1, "Table number is required")
    .max(30, "Table number must be 30 characters or less"),
  capacity: z
    .number({ message: "Capacity must be a number" })
    .int("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .max(50, "Capacity must be 50 or less"),
});

export type EditTableFormValues = z.infer<typeof editTableSchema>;
