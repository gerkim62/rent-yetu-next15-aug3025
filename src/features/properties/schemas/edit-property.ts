import { z } from "zod";



export const editPropertySchema = z.object({
  id: z.number().int().positive("Property ID is required"),
  name: z
    .string()
    .min(1, "Property name is required")
    .max(100, "Property name must be less than 100 characters")
    .optional(),
  location: z
    .string()
    .min(1, "Location is required")
    .max(200, "Location must be less than 200 characters")
    .optional(),
});

export type EditPropertyInput = z.infer<typeof editPropertySchema>;

// Schema for partial updates (useful for PATCH operations)
export const partialEditPropertySchema = editPropertySchema.partial().extend({
  id: z.number().int().positive("Property ID is required"), // ID is always required
});

export type PartialEditPropertyInput = z.infer<
  typeof partialEditPropertySchema
>;
