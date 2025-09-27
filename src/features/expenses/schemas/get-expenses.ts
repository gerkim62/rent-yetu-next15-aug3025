import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { SearchQuerySchema } from "@/shared/schemas/search";

import { z } from "zod";

export const getExpensesSchema = z
  .object({
    addedById: z.string().optional(),
  })
  .extend(SearchQuerySchema.shape)
  .extend(PaginationInputSchema.in.shape);

export type GetExpensesInput = z.input<typeof getExpensesSchema>;
export type GetExpensesOutput = z.output<typeof getExpensesSchema>;
