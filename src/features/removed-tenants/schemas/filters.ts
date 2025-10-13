import z from "zod";

export const removedTenantFiltersSchema = z.object({
  // For now, no filters, but keeping structure similar
});

export type RemovedTenantFilters = z.infer<typeof removedTenantFiltersSchema>;
