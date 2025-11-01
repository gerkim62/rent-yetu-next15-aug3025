import { ChargeFrequencyType } from "@prisma/client";
import { z } from "zod";

export const editExtraChargeSchema = z.object({
  id: z.number().int().positive(),
  name: z
    .string()
    .min(1, "Charge name is required")
    .max(100, "Charge name is too long")
    .optional(),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description is too long")
    .optional(),
  isRecurring: z.boolean().optional(),
  frequencyType: z.nativeEnum(ChargeFrequencyType).optional(),
  frequencyInterval: z.number().int().positive("Interval must be positive").optional(),
}).refine(
  (data) => {
    // If isRecurring is specified, validate frequencyType
    if (data.isRecurring !== undefined && data.frequencyType !== undefined) {
      // If recurring, frequencyType cannot be ONCE
      if (data.isRecurring && data.frequencyType === ChargeFrequencyType.ONCE) {
        return false;
      }
      // If not recurring, frequencyType must be ONCE
      if (!data.isRecurring && data.frequencyType !== ChargeFrequencyType.ONCE) {
        return false;
      }
    }
    return true;
  },
  {
    message: "Frequency type must match recurring selection",
    path: ["frequencyType"],
  }
);

export type EditExtraChargeInput = z.infer<typeof editExtraChargeSchema>;
