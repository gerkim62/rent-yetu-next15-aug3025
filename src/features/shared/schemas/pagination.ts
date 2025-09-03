import { z } from "zod";

// Pagination input schema with sensible defaults
export const PaginationInputSchema = z
  .object({
    page: z.number().int().min(1, "Page must be at least 1").default(1),
    limit: z
      .number()
      .int()
      .min(1, "Limit must be at least 1")
      .max(100, "Limit cannot exceed 100")
      .default(10),
  })
  .transform((data) => ({
    ...data,
    offset: (data.page - 1) * data.limit,
  }));

// Pagination metadata output schema
export const PaginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(0),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

// Generic paginated response schema
export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(
  dataSchema: T
) =>
  z.object({
    data: z.array(dataSchema),
    meta: PaginationMetaSchema,
  });

// Type exports
export type PaginationInput = z.input<typeof PaginationInputSchema>;
export type PaginationOutput = z.output<typeof PaginationInputSchema>;

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;
export type PaginatedResponse<T> = {
  data: T[];
  meta: PaginationMeta;
};
