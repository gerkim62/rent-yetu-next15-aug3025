import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { SearchQuerySchema } from "@/shared/schemas/search";
import { z } from "zod";

export const getDiscountsSchema = z
  .object({
    propertyId: z
      .string()
      .optional()
      .transform((val) => {
        if (!val || val === "") return undefined;
        const parsed = parseInt(val, 10);
        return isNaN(parsed) ? undefined : parsed;
      }),
    tenantStatus: z.string().optional().default("all"),
  })
  .extend(SearchQuerySchema.shape)
  .extend(PaginationInputSchema.in.shape);

export type GetDiscountsInput = z.input<typeof getDiscountsSchema>;
export type GetDiscountsOutput = z.output<typeof getDiscountsSchema>;
