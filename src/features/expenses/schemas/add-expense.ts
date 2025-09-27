import { z } from "zod";

export const addExpenseSchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  description: z.string().optional(),
  date: z.date().optional(),
  affectedPropertyIds: z.array(z.number()),
  affectedUnitIds: z.array(z.number()),
});

export type AddExpenseInput = z.input<typeof addExpenseSchema>;

export type AddExpenseOutput = z.output<typeof addExpenseSchema>;