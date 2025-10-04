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
      after(() => {
        logActivity({
          action: "Tried to delete expense without permission",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          entityId: parsedInput.id.toString(),
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to delete expenses.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action: "Tried to delete expense without active organization",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          entityId: parsedInput.id.toString(),
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to delete expense.",
        logged: true,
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
        after(() => {
          logActivity({
            action: `Tried to delete expense (#${parsedInput.id}) that doesn't exist or doesn't belong to organization`,
            status: "FAILED",
            entityType: "Expense",
            entityId: parsedInput.id.toString(),
            metadata: ctx,
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
        return {
          success: false,
          message: "Expense not found or you don't have access to it.",
          logged: true,
        };
      }

      // Delete the expense
      const deleted = await prisma.expense.delete({
        where: {
          id: parsedInput.id,
        },
      });

      after(() => {
        logActivity({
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
      after(() => {
        logActivity({
          action: `Failed to delete expense (#${parsedInput.id}) due to database error`,
          status: "FAILED",
          entityType: "Expense",
          entityId: parsedInput.id.toString(),
          metadata: {
            ...ctx,
            error: error instanceof Error ? error.message : String(error),
            input: parsedInput,
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to delete expense",
        logged: true,
      };
    }
  });
