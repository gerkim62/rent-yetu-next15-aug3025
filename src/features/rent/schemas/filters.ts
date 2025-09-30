import z from "zod";

export const rentFiltersSchema = z.object({
  property: z.string(),
});

export type RentFilters = z.infer<typeof rentFiltersSchema>;
