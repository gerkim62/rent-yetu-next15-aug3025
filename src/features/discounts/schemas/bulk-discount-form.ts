import { z } from "zod";

/**
 * Client-side form schema for bulk discount modal
 * Uses strict types (Date not coerced) for form validation
 */
export const bulkDiscountFormSchema = z
  .object({
    scope: z.enum(["single", "property", "selected"]),
    tenancyIds: z.array(z.number().int().positive()).default([]),
    propertyId: z.number().int().positive().optional(),
    amount: z
      .number({
        error: "Amount is required",
      })
      .positive("Amount must be greater than 0"),
    paidAt: z.date(),
    description: z.string().min(1, "Description is required"),
  })
  .superRefine((data, ctx) => {
    // For single or selected scope, tenancyIds must have at least one entry
    if (data.scope === "single" || data.scope === "selected") {
      if (data.tenancyIds.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "Please select at least one tenant",
          path: ["tenancyIds"],
        });
      }
    }
    // For property scope, propertyId must be present
    if (data.scope === "property") {
      if (data.propertyId === undefined) {
        ctx.addIssue({
          code: "custom",
          message: "Please select a property",
          path: ["propertyId"],
        });
      }
    }
  });

export type BulkDiscountFormInput = z.input<typeof bulkDiscountFormSchema>;
export type BulkDiscountFormOutput = z.output<typeof bulkDiscountFormSchema>;
