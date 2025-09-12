import { z } from "zod";

// Allow either referencing an existing rent by id or creating a new one by amount
const defaultRentInput = z
  .union([
    z.object({ id: z.number().int().positive() }),
    z.object({ amount: z.number().positive("Amount must be greater than 0") })
  ])
  .optional();

export const addPropertySchema = z.object({
  name: z
    .string()
    .min(1, "Property name is required")
    .max(100, "Property name must be less than 100 characters"),
  location: z
    .string()
    .min(1, "Location is required")
    .max(200, "Location must be less than 200 characters"),
  defaultRent: defaultRentInput,
});

export type AddPropertyInput = z.infer<typeof addPropertySchema>;
