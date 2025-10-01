import { TransactionMethod } from "@prisma/client";
import { z } from "zod";

export const upsertPaymentSchema = z.object({
  id: z
    .number({
      error: "Invalid payment ID",
    })
    .int()
    .positive("Invalid payment ID")
    .optional(),
  amount: z
    .number({
      error: "Amount is required",
    })
    .positive("Amount must be greater than 0"),
  // Keep paidAt as a strict Date to align RHF resolver types
  paidAt: z.date({
    error: "Payment date is required",
  }),
  method: z.enum(TransactionMethod),
  description: z.string().optional(),
  reference: z.string().optional(),
  tenancyId: z
    .number({
      error: "Select a tenant",
    })
    .int()
    .positive("Select a valid tenant"),
});

export type UpsertPaymentInput = z.input<typeof upsertPaymentSchema>;
export type UpsertPaymentOutput = z.output<typeof upsertPaymentSchema>;
