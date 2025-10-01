import { z } from "zod";

/**
 * Client-side form schema for bulk discount modal
 * Uses strict types (Date not coerced) for form validation
 */
export const bulkDiscountFormSchema = z.object({
  scope: z.enum(["single", "property", "selected"]),
  tenancyIds: z
    .array(z.number().int().positive())
    .min(1, "Select at least one tenant"),
  propertyId: z.number().int().positive().optional(),
  amount: z.number().positive("Amount must be greater than 0"),
  paidAt: z.date(),
  description: z.string().min(1, "Description is required"),
});

export type BulkDiscountFormInput = z.input<typeof bulkDiscountFormSchema>;
export type BulkDiscountFormOutput = z.output<typeof bulkDiscountFormSchema>;
