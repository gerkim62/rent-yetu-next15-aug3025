import { z } from "zod";

export const upsertDiscountSchema = z.object({
  id: z.number().int().positive().optional(),
  amount: z.number().positive("Amount must be greater than 0"),
  paidAt: z.date(),
  description: z.string().min(1, "Description is required"),
  tenancyId: z.number().int().positive("Select a valid tenant"),
});

export type UpsertDiscountInput = z.input<typeof upsertDiscountSchema>;
export type UpsertDiscountOutput = z.output<typeof upsertDiscountSchema>;
