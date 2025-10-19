import z from "zod";
import { zonedStartOfDay } from "@/lib/zoned-date-helpers";
import { formatDate } from "@/lib/format";
import { isFirstOfMonthInZone as isDate1OfMonthInZone } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

const createEffectiveDateSchema = (minDate?: Date) => {
  let schema = z.coerce
    .date({
      error: "Required and must be a valid date",
    })
    .refine(
      (date) => {
        return isDate1OfMonthInZone(date, LOCAL_TIMEZONE);
      },
      {
        message: "Must be date 1 of the month",
      }
    );

  if (minDate) {
    schema = schema.refine(
      (date) => {
        return zonedStartOfDay(date, LOCAL_TIMEZONE) > zonedStartOfDay(minDate, LOCAL_TIMEZONE);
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

export const updateRentSchema = z.object({
  unitId: z.number(),
  amount: RentAmountSchema,
  effectiveDate: EffectiveDateSchema,
});

export const fixRentSchema = z.object({
  id: z.number(),
  amount: RentAmountSchema,
});

export const bulkUpdateRentSchema = z.object({
  unitIds: z.array(z.number()),
  amount: RentAmountSchema,
  effectiveDate: EffectiveDateSchema,
});

export type UpdateRentInput = z.infer<typeof updateRentSchema>;
export type FixRentInput = z.infer<typeof fixRentSchema>;
export type BulkUpdateRentInput = z.infer<typeof bulkUpdateRentSchema>;

export { createEffectiveDateSchema };
