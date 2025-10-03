import { z } from "zod";

export const deleteMaintenanceRequestSchema = z.object({
  id: z.number(),
});

export type DeleteMaintenanceRequestInput = z.input<
  typeof deleteMaintenanceRequestSchema
>;
