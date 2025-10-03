import { z } from "zod";

export const getMaintenanceRequestsSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  q: z.string().optional(),
  status: z
    .enum(["unspecified", "PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
    .optional(),
  propertyId: z.coerce.number().optional(),
  unitId: z.coerce.number().optional(),
});

export type GetMaintenanceRequestsInput = z.input<
  typeof getMaintenanceRequestsSchema
>;

export type GetMaintenanceRequestsOutput = z.output<
  typeof getMaintenanceRequestsSchema
>;
