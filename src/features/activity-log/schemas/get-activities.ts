import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { SearchQuerySchema } from "@/shared/schemas/search";
import { ActivityStatus } from "@prisma/client";
import z from "zod";

const getActivitiesSchema = z.object({
  ...PaginationInputSchema.in.shape,
  ...SearchQuerySchema.shape,
  status: z.enum(ActivityStatus).optional(),
  entityType: z.string().optional(),
  userId: z.string().optional(),
});

type GetActivitiesInput = z.input<typeof getActivitiesSchema>;
type GetActivitiesOutput = z.output<typeof getActivitiesSchema>;

export {
  getActivitiesSchema,
  type GetActivitiesInput,
  type GetActivitiesOutput,
};
