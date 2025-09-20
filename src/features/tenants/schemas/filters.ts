import z from "zod";

export const tenantFiltersSchema = z.object({
  withArrears: z.enum(["unspecified", "true", "false"]),
});

export type TenantFilters = z.infer<typeof tenantFiltersSchema>;

