import z from "zod";

// Shared
export const RentIdSchema = z.object({ rentId: z.number().int().positive() });

export const ListRentHistorySchema = z.object({
  propertyId: z.number().int().positive(),
  unitIds: z.array(z.number().int().positive()).optional(),
  page: z.number().int().min(1).default(1).optional(),
  pageSize: z.number().int().min(1).max(100).default(20).optional(),
});

export const ScheduleRentChangeSchema = z.object({
  propertyId: z.number().int().positive(),
  unitIds: z.array(z.number().int().positive()).optional(),
  amount: z.number().positive(),
  effectiveDate: z.coerce.date().refine((d) => d.getTime() > Date.now(), {
    message: "Effective date must be in the future",
  }),
  closePrevious: z.boolean().default(true).optional(),
});

export const UpdateHistoricalAmountSchema = z.object({
  rentId: z.number().int().positive(),
  amount: z.number().positive(),
});

export type ListRentHistoryInput = z.infer<typeof ListRentHistorySchema>;
export type ScheduleRentChangeInput = z.infer<typeof ScheduleRentChangeSchema>;
export type UpdateHistoricalAmountInput = z.infer<
  typeof UpdateHistoricalAmountSchema
>;
