"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { editExpenseSchema } from "../schemas/edit-expense";
import { diffObjects } from "@/lib/diff";
import { purgeCache } from "@/services/caching/utils";

export const editExpense = actionClient
  .inputSchema(editExpenseSchema)
  .use(
    authorize({
      expense: ["manage"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You do not have permission to edit expenses.",
        logged: false,
      };
    }

    if (!ctx.organization?.organizationId) {
      return {
        success: false,
        message: "No organization found. Unable to edit expense.",
        logged: false,
      };
    }

    try {
      const existingExpense = await prisma.expense.findUnique({
        where: { id: parsedInput.id },
        include: {
          affectedProperties: true,
          affectedUnits: true,
        },
      });

      if (!existingExpense) {
        return {
          success: false,
          message: "Expense not found.",
          logged: false,
        };
      }

      const expense = await prisma.expense.update({
        where: {
          id: parsedInput.id,
        },
        data: {
          amount: parsedInput.amount,
          description: parsedInput.description,
          date: parsedInput.date || new Date(),
          affectedProperties: {
            set: parsedInput.affectedPropertyIds.map((id) => ({ id })),
          },
          affectedUnits: {
            set: parsedInput.affectedUnitIds.map((id) => ({ id })),
          },
        },
        include: {
          affectedProperties: true,
          affectedUnits: true,
        },
      });

      const flatBefore = {
        amount: existingExpense.amount,
        description: existingExpense.description,
        date: existingExpense.date,
      };
      const flatAfter = {
        amount: expense.amount,
        description: expense.description,
        date: expense.date,
      };
      const diffText = diffObjects(flatBefore, flatAfter) || "no changes";
      const actionDescription = `Edited expense (#${expense.id}) changes => ${diffText}`;

      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "Expense",
          entityId: expense.id.toString(),
          metadata: {
            before: existingExpense,
            after: expense,
            changes: {
              amount: parsedInput.amount,
              description: parsedInput.description,
              date: parsedInput.date,
              affectedPropertyIds: parsedInput.affectedPropertyIds,
              affectedUnitIds: parsedInput.affectedUnitIds,
            },
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      purgeCache([
        {
          model: "Expense",
          orgId: ctx.organization.organizationId,
          id: expense.id,
          mode: "immediate" as const,
        },
      ]);

      return {
        success: true,
        message: "Expense updated successfully.",
        payload: expense,
        logged: true,
        pagination: false,
      };
    } catch (error) {
      console.error("Error editing expense:", error);
      return {
        success: false,
        message: "Failed to edit expense",
        logged: false,
      };
    }
  });
