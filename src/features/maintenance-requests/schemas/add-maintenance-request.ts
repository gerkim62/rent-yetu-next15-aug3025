import { z } from "zod";

export const addMaintenanceRequestSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title is too long"),
  description: z.string().min(1, "Description is required"),
  status: z
    .enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .optional(),
  cost: z.coerce.number().int().positive("Cost must be positive").optional(),
  affectedPropertyIds: z.array(z.number()).min(0),
  affectedUnitIds: z.array(z.number()).min(0),
});

export type AddMaintenanceRequestInput = z.input<
  typeof addMaintenanceRequestSchema
>;

export type AddMaintenanceRequestOutput = z.output<
  typeof addMaintenanceRequestSchema
>;
