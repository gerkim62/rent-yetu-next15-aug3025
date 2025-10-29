import { z } from "zod";

export const DocumentsFiltersSchema = z.object({
  q: z.string().optional(),
  tenantId: z
    .string()
    .optional()
    .transform((val) => {
      if (!val || val === "all") return undefined;
      const parsed = parseInt(val);
      return isNaN(parsed) ? undefined : parsed;
    }),
  dateFrom: z
    .string()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
  dateTo: z
    .string()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
});

export type DocumentsFilters = z.infer<typeof DocumentsFiltersSchema>;