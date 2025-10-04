import { ActivityStatus } from "@prisma/client";
import z from "zod";
import { SearchQuerySchema } from "@/shared/schemas/search";

export const activityLogFiltersSchema = z.object({
  status: z.enum(["unspecified", ...Object.values(ActivityStatus)] as const),
  entityType: z.union([z.literal("unspecified"), z.string()]).optional(),
  userId: z.union([z.literal("unspecified"), z.string()]).optional(),
  ...SearchQuerySchema.shape,
});

export type ActivityLogFilters = z.infer<typeof activityLogFiltersSchema>;
