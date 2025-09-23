import { ActivityStatus } from "@prisma/client";
import z from "zod";

export const activityLogFiltersSchema = z.object({
  status: z.enum(["unspecified", ...Object.values(ActivityStatus)] as const),
  entityType: z.union([z.literal("unspecified"), z.string()]).optional(),
});

export type ActivityLogFilters = z.infer<typeof activityLogFiltersSchema>;
