import { TransactionMethod } from "@prisma/client";
import { z } from "zod";

export const addBulkDiscountSchema = z
  .object({
    scope: z.enum(["single", "property", "selected"]),
    tenancyIds: z.array(z.number().int().positive()).default([]),
    amount: z.coerce.number().positive("Discount amount must be positive"),
    paidAt: z.coerce.date().optional(),
    method: z.enum(TransactionMethod).default(TransactionMethod.CASH),
    description: z.string().min(1, "Description is required"),
    propertyId: z.number().int().positive().optional(), // For property-wide scope
  })
  .superRefine((data, ctx) => {
    // For single or selected scope, tenancyIds must have at least one entry
    if (data.scope === "single" || data.scope === "selected") {
      if (data.tenancyIds.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "At least one tenant is required",
          path: ["tenancyIds"],
        });
      }
    }
    // For property scope, propertyId must be present
    if (data.scope === "property") {
      if (data.propertyId === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Property ID is required for property scope",
          path: ["propertyId"],
        });
      }
    }
  });

export type AddBulkDiscountInput = z.input<typeof addBulkDiscountSchema>;
export type AddBulkDiscountOutput = z.output<typeof addBulkDiscountSchema>;
