import { z } from "zod";

export const DocumentsFiltersSchema = z.object({
  tenantId: z.string().optional().transform(val => val ? parseInt(val) : undefined),
  dateFrom: z.string().optional().transform(val => val ? new Date(val) : undefined),
  dateTo: z.string().optional().transform(val => val ? new Date(val) : undefined),
});

export type DocumentsFilters = z.infer<typeof DocumentsFiltersSchema>;