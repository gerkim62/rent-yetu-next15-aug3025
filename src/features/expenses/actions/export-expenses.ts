"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

async function fetchExpensesWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([{
    model: "Expense",
    orgId: organizationId,
  }]);

  return await prisma.expense.findMany({
    where: {
      organizationId,
    },
    select: {
      id: true,
      amount: true,
      description: true,
      date: true,
      createdAt: true,
      updatedAt: true,
      addedBy: {
        select: {
          name: true,
          email: true,
        },
      },
      affectedProperties: {
        select: {
          id: true,
          name: true,
        },
      },
      affectedUnits: {
        select: {
          id: true,
          name: true,
          property: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      date: "desc",
    },
  });
}

export const exportExpenses = actionClient
  .use(
    authorize({
      expense: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const expenses = await fetchExpensesWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into UI-ready format
    const formatted = expenses.map((expense) => {
      const affectedPropertiesNames = expense.affectedProperties
        .map((p) => p.name)
        .join(", ");

      const affectedUnitsNames = expense.affectedUnits
        .map((u) => `${u.property.name} - ${u.name}`)
        .join(", ");

      return {
        "Expense ID": expense.id,
        Description: expense.description ?? "",
        "Amount (Ksh)": expense.amount.toFixed(2),
        Date: expense.date.toISOString().split("T")[0],
        "Added By (Name)": expense.addedBy.name,
        "Added By (Email)": expense.addedBy.email,
        "Affected Properties": affectedPropertiesNames || "None",
        "Affected Units": affectedUnitsNames || "None",
        "Created At": expense.createdAt.toISOString().split("T")[0],
        "Updated At": expense.updatedAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Expenses exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
