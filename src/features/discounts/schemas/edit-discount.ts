import { TransactionMethod } from "@prisma/client";
import { z } from "zod";

export const editDiscountSchema = z.object({
  id: z.number().int().positive(),
  amount: z.coerce
    .number()
    .positive("Discount amount must be positive")
    .optional(),
  paidAt: z.coerce.date().optional(),
  method: z.nativeEnum(TransactionMethod).optional(),
  description: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  tenancyId: z.number().int().positive().optional(),
});

export type EditDiscountInput = z.input<typeof editDiscountSchema>;
export type EditDiscountOutput = z.output<typeof editDiscountSchema>;
