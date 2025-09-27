import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { after } from "next/server";
import "server-only";
import {
  getExpensesSchema,
  type GetExpensesInput,
} from "../schemas/get-expenses";

export const getExpenses = actionClient
  .schema(getExpensesSchema)
  .use(
    authorize({
      expense: ["read"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to access expenses without permission",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view expenses.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action: "Tried to access expenses without active organization",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to fetch expenses.",
        logged: true,
      };
    }

    try {
      const expenses = await fetchExpensesWithCaching({
        organizationId: ctx.organization.organizationId,
        filters: parsedInput,
      });

      return {
        success: true,
        message: "Expenses fetched successfully.",
        payload: expenses,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching expenses:", error);
      after(() => {
        logActivity({
          action: "Unable to retrieve expenses due to a system error",
          status: "FAILED",
          entityType: "Expense",
          metadata: {
            ...ctx,
            error: JSON.stringify(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to fetch expenses",
        logged: true,
      };
    }
  });

async function fetchExpensesWithCaching({
  organizationId,
  filters,
}: {
  organizationId: string;
  filters: GetExpensesInput;
}) {
  "use cache";
  enrollToCaching({
    model: "Expense",
    orgId: organizationId,
  });

  const where: any = {
    // Assuming expenses are linked to organization via properties or units
    // Since Expense has affectedProperties and affectedUnits, we need to filter by org
    // But Expense model doesn't have direct org relation, so we filter via affectedProperties
    affectedProperties: {
      some: {
        organizationId,
      },
    },
  };

  if (filters.q) {
    where.description = {
      contains: filters.q,
      mode: "insensitive",
    };
  }

  if (filters.addedBy) {
    where.addedBy = {
      OR: [
        { name: { contains: filters.addedBy, mode: "insensitive" } },
        { email: { contains: filters.addedBy, mode: "insensitive" } },
      ],
    };
  }

  return await prisma.expense.findMany({
    where,
    include: {
      addedBy: {
        select: {
          id: true,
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
              id: true,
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
