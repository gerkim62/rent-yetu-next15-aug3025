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

  const RentAmountSchema = z.coerce
  .number({
   error: "Amount is required and must be a number",
  })
  .positive({
    error: "Invalid. Amount must be more than zero",
  });

export const addRentSchema = z.object({
  unitId: z.number(),
  amount: RentAmountSchema,
  effectiveDate: EffectiveDateSchema,
});

export const editRentSchema = z.object({
  id: z.number(),
  amount: RentAmountSchema,
});

export const bulkAddRentSchema = z.object({
  unitIds: z.array(z.number()),
  amount: RentAmountSchema,
  effectiveDate: EffectiveDateSchema,
});

export type AddRentInput = z.infer<typeof addRentSchema>;
export type EditRentInput = z.infer<typeof editRentSchema>;
export type BulkAddRentInput = z.infer<typeof bulkAddRentSchema>;
