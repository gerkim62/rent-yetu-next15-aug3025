import { z } from "zod";

export const getExpensesSchema = z.object({
  q: z.string().optional(),
  addedBy: z.string().optional(),
});

export type GetExpensesInput = z.infer<typeof getExpensesSchema>;
