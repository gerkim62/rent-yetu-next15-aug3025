import { z } from "zod";


export const addPropertySchema = z.object({
  name: z
    .string()
    .min(1, "Property name is required")
    .max(100, "Property name must be less than 100 characters"),
  location: z
    .string()
    .min(1, "Location is required")
    .max(200, "Location must be less than 200 characters"),

});

export type AddPropertyInput = z.infer<typeof addPropertySchema>;
