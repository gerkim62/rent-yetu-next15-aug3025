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
      after(() => {
        logActivity({
          action: "Tried to edit expense without permission",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to edit expenses.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action: "Tried to edit expense without active organization",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to edit expense.",
        logged: true,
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
        after(() => {
          logActivity({
            action: `Tried to edit expense with ID ${parsedInput.id} (amount: ${parsedInput.amount}, description: '${parsedInput.description}') but expense not found`,
            status: "FAILED",
            entityType: "Expense",
            metadata: { id: parsedInput.id },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
        return {
          success: false,
          message: "Expense not found.",
          logged: true,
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

      const diffText = diffObjects(existingExpense, expense) || "no changes";
      const actionDescription = `Edited expense (#${expense.id}) changes => ${diffText}`;

      after(() => {
        logActivity({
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
      after(() => {
        logActivity({
          action: `Failed to edit expense (#${parsedInput.id}) amount ${parsedInput.amount} description '${parsedInput.description}' due to database error`,
          status: "FAILED",
          entityType: "Expense",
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
        message: "Failed to edit expense",
        logged: true,
      };
    }
  });
