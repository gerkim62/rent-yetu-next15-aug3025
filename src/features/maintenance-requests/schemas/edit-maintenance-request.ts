import { z } from "zod";

export const editMaintenanceRequestSchema = z.object({
  id: z.number(),
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title is too long")
    .optional(),
  description: z.string().min(1, "Description is required").optional(),
  status: z
    .enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .optional(),
  cost: z.coerce.number().int().positive("Cost must be positive").optional(),
  affectedPropertyIds: z.array(z.number()).optional(),
  affectedUnitIds: z.array(z.number()).optional(),
});

export type EditMaintenanceRequestInput = z.input<
  typeof editMaintenanceRequestSchema
>;

export type EditMaintenanceRequestOutput = z.output<
  typeof editMaintenanceRequestSchema
>;
