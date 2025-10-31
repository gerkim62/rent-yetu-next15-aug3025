import { PaymentMethod } from "@prisma/client";
import { z } from "zod";

export const addDiscountSchema = z.object({
  amount: z.coerce
    .number({
      error: "Discount amount is required",
    })
    .positive("Discount amount must be positive"),
  paidAt: z.coerce.date().optional(),
  method: z.enum(PaymentMethod).default("CASH"),
  description: z.string().catch(""),
  reference: z.string().optional(),
  tenancyId: z
    .number({
      error: "Tenancy is required",
    })
    .int({
      error: "Tenancy is required",
    })
    .positive("Tenancy is required"),
});

export type AddDiscountInput = z.input<typeof addDiscountSchema>;
export type AddDiscountOutput = z.output<typeof addDiscountSchema>;
