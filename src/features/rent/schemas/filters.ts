import z from "zod";

export const rentFiltersSchema = z.object({
  property: z.string(),
  // search query (uses `q` query param from the shared SearchInput component)
  q: z.string().catch(""),
});

export type RentFilters = z.infer<typeof rentFiltersSchema>;
