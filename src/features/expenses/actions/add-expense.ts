"use server"

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import "server-only";
import { addExpenseSchema } from "../schemas/add-expense";
import { purgeCache } from "@/services/caching/utils";

export const addExpense = actionClient
  .inputSchema(addExpenseSchema)
  .use(
    authorize({
      expense: ["manage"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to add expense without permission",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to add expenses.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action: "Tried to add expense without active organization",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to add expense.",
        logged: true,
      };
    }

    try {
      const expense = await prisma.expense.create({
        data: {
          organizationId: ctx.organization.organizationId,
          amount: parsedInput.amount,
          description: parsedInput.description,
          date: parsedInput.date || new Date(),
          addedById: ctx.organization.userId,
          affectedProperties: {
            connect: parsedInput.affectedPropertyIds.map((id) => ({ id })),
          },
          affectedUnits: {
            connect: parsedInput.affectedUnitIds.map((id) => ({ id })),
          },
        },
      });

      after(() => {
        logActivity({
          action: `Added expense (#${expense.id}) amount ${parsedInput.amount} description '${parsedInput.description}' affecting ${parsedInput.affectedPropertyIds.length} properties and ${parsedInput.affectedUnitIds.length} units`,
          status: "SUCCEEDED",
          entityType: "Expense",
          entityId: expense.id.toString(),
          metadata: {
            amount: parsedInput.amount,
            description: parsedInput.description,
            affectedProperties: parsedInput.affectedPropertyIds.length,
            affectedUnits: parsedInput.affectedUnitIds.length,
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
        message: "Expense added successfully.",
        payload: expense,
        logged: true,
        pagination:false,
      };
    } catch (error) {
      console.error("Error adding expense:", error);
      after(() => {
        logActivity({
          action: `Failed to add expense amount ${parsedInput.amount} description '${parsedInput.description}' due to database error`,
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
        message: "Failed to add expense",
        logged: true,
      };
    }
  });