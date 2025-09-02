import { z } from "zod";

export const upsertPropertySchema = z.object({
  id: z.number().optional(),
  name: z
    .string()
    .min(1, "Property name is required")
    .max(100, "Property name must be less than 100 characters"),
  location: z
    .string()
    .min(1, "Location is required")
    .max(200, "Location must be less than 200 characters"),
});

export type UpsertPropertyInput = z.infer<typeof upsertPropertySchema>;
