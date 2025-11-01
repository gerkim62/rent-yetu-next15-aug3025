import { ChargeFrequencyType } from "@prisma/client";
import { z } from "zod";

export const createExtraChargeSchema = z.object({
  name: z
    .string({
      error: "Charge name is required",
    })
    .min(1, "Charge name is required")
    .max(100, "Charge name is too long"),
  description: z
    .string({
      error: "Description is required",
    })
    .min(1, "Description is required")
    .max(500, "Description is too long"),
  isRecurring: z.boolean(),
  frequencyType: z.enum(ChargeFrequencyType, {
    error: "Required",
  }),
  frequencyInterval: z
    .number({
      error: "Required",
    })
    .int()
    .positive("Interval must be positive")
    .optional(),
}).refine(
  (data) => {
    // If recurring, frequencyType cannot be ONCE
    if (data.isRecurring && data.frequencyType === ChargeFrequencyType.ONCE) {
      return false;
    }
    // If not recurring, frequencyType must be ONCE
    if (!data.isRecurring && data.frequencyType !== ChargeFrequencyType.ONCE) {
      return false;
    }
    return true;
  },
  {
    message: "Frequency type must match recurring selection",
    path: ["frequencyType"],
  }
);

export type CreateExtraChargeInput = z.infer<typeof createExtraChargeSchema>;
