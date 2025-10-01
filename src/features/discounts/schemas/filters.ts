import { z } from "zod";

export const discountFiltersSchema = z.object({
  property: z
    .union([z.coerce.number().int().positive(), z.literal("all")])
    .catch("all"),
});

export type DiscountFilters = z.infer<typeof discountFiltersSchema>;
