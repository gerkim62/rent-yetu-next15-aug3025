import { PhoneNumberSchema } from "@/lib/zod";
import { z } from "zod";

export const upsertUnitSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z
    .string({
      error: " Unit name is required",
    })
    .min(1, "Unit name is required")
    .max(100, "Unit name is too long"),
  rent: z.object({
    amount: z
      .number({
        error: "Rent amount is required",
      })
      .positive("Rent must be greater than 0"),
  }),
  propertyId: z.number().int().positive(),
  tenant: z
    .object({
      name: z
        .string({
          error: "Tenant name is required",
        })
        .min(1)
        .max(100, "Tenant name is too long"),
      email: z
        .email({
          error: "Invalid email address",
        })
        .optional(),
      phone: PhoneNumberSchema,
      balance: z.number({
        error: "Balance must be a number",
      }),
    })
    .optional(),
});

export type UpsertUnitInput = z.input<typeof upsertUnitSchema>;
export type UpsertUnitOutput = z.output<typeof upsertUnitSchema>;
