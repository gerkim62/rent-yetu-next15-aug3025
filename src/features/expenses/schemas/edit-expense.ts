import { z } from "zod";

export const editExpenseSchema = z.object({
  id: z.coerce.number(),
  amount: z.coerce.number().positive("Amount must be positive"),
  description: z.string().optional(),
  date: z.coerce.date().optional(),
  affectedPropertyIds: z.array(z.coerce.number()),
  affectedUnitIds: z.array(z.coerce.number()),
});

export type EditExpenseInput = z.input<typeof editExpenseSchema>;

export type EditExpenseOutput = z.output<typeof editExpenseSchema>;