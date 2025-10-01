import { TransactionMethod } from "@prisma/client";
import { z } from "zod";

export const addDiscountSchema = z.object({
  amount: z.coerce.number().positive("Discount amount must be positive"),
  paidAt: z.coerce.date().optional(),
  method: z.nativeEnum(TransactionMethod).default("CASH"),
  description: z.string().min(1, "Description is required").optional(),
  reference: z.string().optional(),
  tenancyId: z.number().int().positive("Tenancy is required"),
});

export type AddDiscountInput = z.input<typeof addDiscountSchema>;
export type AddDiscountOutput = z.output<typeof addDiscountSchema>;
