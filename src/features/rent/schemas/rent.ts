import z from "zod";

const EffectiveDateSchema = z.coerce
  .date({
    error: "Required and must be a valid date",
  })
  .refine(
    (date) => {
      const now = new Date();
      return date.getDate() === 1 && date > now;
    },
    {
      message: "Must be the 1st of a future month",
    }
  );

export const addRentSchema = z.object({
  unitId: z.number(),
  amount: z.coerce.number().positive({
    error: "Invald. Amount must be more than zero",
  }),
  effectiveDate: EffectiveDateSchema,
});

export const editRentSchema = z.object({
  id: z.number(),
  amount: z.number().positive(),
});

export const bulkAddRentSchema = z.object({
  unitIds: z.array(z.number()),
  amount: z.coerce.number().positive(),
  effectiveDate: EffectiveDateSchema,
});

export type AddRentInput = z.infer<typeof addRentSchema>;
export type EditRentInput = z.infer<typeof editRentSchema>;
export type BulkAddRentInput = z.infer<typeof bulkAddRentSchema>;
