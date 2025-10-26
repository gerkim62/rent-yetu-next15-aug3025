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
      return {
        success: false,
        message: "You do not have permission to add expenses.",
        logged: false,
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

      after(async () => {
        await logActivity({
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
          mode: "immediate" as const,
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
      return {
        success: false,
        message: "Failed to add expense",
        logged: false,
      };
    }
  });