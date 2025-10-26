"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import "server-only";
import { deleteExpenseSchema } from "../schemas/delete-expense";
import { purgeCache } from "@/services/caching/utils";

export const deleteExpense = actionClient
  .inputSchema(deleteExpenseSchema)
  .use(
    authorize({
      expense: ["manage"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You do not have permission to delete expenses.",
        logged: false,
      };
    }

    if (!ctx.organization?.organizationId) {
      return {
        success: false,
        message: "No organization found. Unable to delete expense.",
        logged: false,
      };
    }

    try {
      // First, verify the expense belongs to this organization
      const existingExpense = await prisma.expense.findFirst({
        where: {
          id: parsedInput.id,
          organizationId: ctx.organization.organizationId,
        },
      });

      if (!existingExpense) {
        return {
          success: false,
          message: "Expense not found or you don't have access to it.",
          logged: false,
        };
      }

      // Delete the expense
      const deleted = await prisma.expense.delete({
        where: {
          id: parsedInput.id,
        },
      });

      after(async () => {
        await logActivity({
          action: `Deleted expense (#${parsedInput.id}) amount ${existingExpense.amount} description '${existingExpense.description}'`,
          status: "SUCCEEDED",
          entityType: "Expense",
          entityId: parsedInput.id.toString(),
          metadata: {
            amount: existingExpense.amount,
            description: existingExpense.description,
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      purgeCache([
        {
          model: "Expense",
          orgId: ctx.organization.organizationId,
          id: parsedInput.id,
          mode: "immediate" as const,
        },
      ]);

      return {
        success: true,
        message: "Expense deleted successfully.",
        logged: true,
        pagination: false,
        payload: deleted,
      };
    } catch (error) {
      console.error("Error deleting expense:", error);
      return {
        success: false,
        message: "Failed to delete expense",
        logged: false,
      };
    }
  });
