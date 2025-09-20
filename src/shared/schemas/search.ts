import z from "zod";

export const SearchQuerySchema = z.object({
  q: z
    .string()
    .min(1, "Query must be at least 1 character")
    .max(100, "Query cannot exceed 100 characters").catch(""),
});

export type SearchQuery = z.input<typeof SearchQuerySchema>;
