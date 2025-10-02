import z from "zod";
import { startOfDay, startOfMonth, isSameDay } from "date-fns";
import { formatDate } from "@/lib/format";

const createEffectiveDateSchema = (minDate?: Date) => {
  let schema = z.coerce
    .date({
      error: "Required and must be a valid date",
    })
    .refine(
      (date) => {
        // Check if the date is the first day of the month using date-fns
        // This handles timezone issues consistently
        const firstDayOfMonth = startOfMonth(date);
        return isSameDay(date, firstDayOfMonth);
      },
      {
        message: "Must be date 1 of the month",
      }
    );

  if (minDate) {
    schema = schema.refine(
      (date) => {
        return startOfDay(date) > startOfDay(minDate);
      },
      {
        message: `Must be after ${formatDate(minDate)}`,
      }
    );
  }

  return schema;
};

const EffectiveDateSchema = createEffectiveDateSchema();

const RentAmountSchema = z.coerce
  .number({
    error: "Amount is required and must be a number",
  })
  .positive({
    error: "Amount must be more than zero",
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

export { createEffectiveDateSchema };
