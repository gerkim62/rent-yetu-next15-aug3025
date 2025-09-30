import z from "zod";

export const rentSchema = z.object({
  id: z.number(),
  unitId: z.number(),
  amount: z.number().positive(),
  validFrom: z.date(),
  validUntil: z.date().nullable(),
  createdAt: z.date(),
});

export const addRentSchema = z.object({
  unitId: z.number(),
  amount: z.coerce.number().positive({
    error: "Invald. Amount must be more than zero",
  }),
  effectiveDate: z.coerce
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
    ),
});

export const editRentSchema = z.object({
  id: z.number(),
  amount: z.number().positive(),
});

export const bulkAddRentSchema = z.object({
  unitIds: z.array(z.number()),
  amount: z.number().positive(),
  effectiveDate: z.string().refine((val) => new Date(val) > new Date(), {
    message: "Effective date must be in the future",
  }),
});

export type Rent = z.infer<typeof rentSchema>;
export type AddRentInput = z.infer<typeof addRentSchema>;
export type EditRentInput = z.infer<typeof editRentSchema>;
export type BulkAddRentInput = z.infer<typeof bulkAddRentSchema>;
