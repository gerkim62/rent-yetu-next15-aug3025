import { z } from "zod";

export const upsertUnitSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z
    .string({
      error: " Unit name is required",
    })
    .min(1, "Unit name is required")
    .max(100, "Unit name is too long"),
  rentAmount: z
    .number({
      error: "Rent amount is required",
    })
    .positive("Rent must be greater than 0"),
  propertyId: z.number().int().positive(),
});

export type UpsertUnitInput = z.input<typeof upsertUnitSchema>;
export type UpsertUnitOutput = z.output<typeof upsertUnitSchema>;
