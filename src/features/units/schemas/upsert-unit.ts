import { z } from "zod";

export const upsertUnitSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().min(1, "Unit name is required").max(100),
  rentAmount: z.number().positive("Rent must be greater than 0"),
  propertyId: z.number().int().positive(),
});

export type UpsertUnitInput = z.input<typeof upsertUnitSchema>;
export type UpsertUnitOutput = z.output<typeof upsertUnitSchema>;
