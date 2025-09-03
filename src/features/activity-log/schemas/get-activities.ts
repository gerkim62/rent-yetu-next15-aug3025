import { PaginationInputSchema } from "@/features/shared/schemas/pagination";
import { ActivityStatus } from "@/prisma.gen/enums";
import z from "zod";

const getActivitiesSchema = z.object({
  ...PaginationInputSchema.in.shape,
  status: z.enum(ActivityStatus).optional(),
  entity: z.string().optional(),
  userId: z.string().optional(),
});

type GetActivitiesInput = z.input<typeof getActivitiesSchema>;
type GetActivitiesOutput = z.output<typeof getActivitiesSchema>;

export {
  getActivitiesSchema,
  type GetActivitiesInput,
  type GetActivitiesOutput,
};
