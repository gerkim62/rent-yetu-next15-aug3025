"use client";

import * as React from "react";
import { Expense } from "@prisma/client";
import { AddExpenseModal } from "./add-expense-modal";
import { EditExpenseModal } from "./edit-expense-modal";

// Types for your expense with relations
type ExpenseWithRelations = Expense & {
  affectedProperties: { id: number; name: string }[];
  affectedUnits: { id: number; name: string }[];
};

interface UpsertExpenseModalProps {
  children: React.ReactNode;
  expense?: ExpenseWithRelations | null;
}

export function UpsertExpenseModal({
  children,
  expense 
  // ={
  //   id: 0,
  //   amount: 0,
  //   description: "",
  //   addedById: "0",
  //   affectedProperties: [],
  //   affectedUnits: [],
  //   createdAt: new Date(),
  //   updatedAt: new Date(),
  //   date: new Date(),
  // }
   ,
}: UpsertExpenseModalProps) {
  const isEdit = expense != null;

  if (isEdit) {
    return <EditExpenseModal expense={expense}>{children}</EditExpenseModal>;
  }

  return <AddExpenseModal>{children}</AddExpenseModal>;
}
