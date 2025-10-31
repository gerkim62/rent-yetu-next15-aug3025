import { PaymentMethod } from "@prisma/client";
import { z } from "zod";

export const upsertDiscountSchema = z.object({
  id: z.number().int().positive().optional(),
amount: z
    .number({
      error: "Discount amount is required",
    })
    .positive("Discount amount must be positive"),
  paidAt: z.date().optional(),
  method: z.enum(PaymentMethod).default("CASH"),
  description: z.string().catch(""),
  reference: z.string().optional(),
  tenancyId: z
    .number({
      error: "Tenant is required",
    })
    .int({
      error: "Tenant is required",
    })
    .positive("Tenant is required"),
});


export type UpsertDiscountInput = z.input<typeof upsertDiscountSchema>;
export type UpsertDiscountOutput = z.output<typeof upsertDiscountSchema>;
