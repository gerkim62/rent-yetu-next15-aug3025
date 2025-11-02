import { z } from "zod";
import { PaymentMethod } from "@prisma/client";

export const paymentFiltersSchema = z.object({
  unitId: z.number().int().positive().optional(),
  extraChargeId: z.number().int().positive().optional(),
  tenancyId: z.number().int().positive().optional(),
  method: z.nativeEnum(PaymentMethod).optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
});

export type PaymentFilters = z.infer<typeof paymentFiltersSchema>;
