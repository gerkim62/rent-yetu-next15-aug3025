import { z } from "zod";

export const deleteExpenseSchema = z.object({
  id: z.number().positive("Expense ID is required"),
});

export type DeleteExpenseInput = z.infer<typeof deleteExpenseSchema>;
