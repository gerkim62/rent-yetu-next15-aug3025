import { TransactionMethod } from "@prisma/client";
import { z } from "zod";

export const addBulkDiscountSchema = z.object({
  scope: z.enum(["single", "property", "selected"]),
  tenancyIds: z
    .array(z.number().int().positive())
    .min(1, "At least one tenant is required"),
  amount: z.coerce.number().positive("Discount amount must be positive"),
  paidAt: z.coerce.date().optional(),
  method: z.nativeEnum(TransactionMethod).default("CASH"),
  description: z.string().min(1, "Description is required").optional(),
  reference: z.string().optional(),
  propertyId: z.number().int().positive().optional(), // For property-wide scope
});

export type AddBulkDiscountInput = z.input<typeof addBulkDiscountSchema>;
export type AddBulkDiscountOutput = z.output<typeof addBulkDiscountSchema>;
