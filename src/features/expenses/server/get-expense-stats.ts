import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { after } from "next/server";
import "server-only";
import { startOfMonth, endOfMonth } from "date-fns";

export type ExpenseStats = {
  totalExpenses: number;
  totalAmount: number;
  thisMonthAmount: number;
};

export const getExpenseStats = actionClient
  .use(
    authorize({
      expense: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to access expense stats without permission",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view expense stats.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action: "Tried to access expense stats without active organization",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to fetch expense stats.",
        logged: true,
      };
    }

    try {
      const stats = await fetchExpenseStatsWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true,
        message: "Expense stats fetched successfully.",
        payload: stats,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching expense stats:", error);
      after(() => {
        logActivity({
          action: "Failed to retrieve expense statistics due to database error",
          status: "FAILED",
          entityType: "Expense",
          metadata: {
            ...ctx,
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to fetch expense stats",
        logged: true,
      };
    }
  });

async function fetchExpenseStatsWithCaching({
  organizationId,
}: {
  organizationId: string;
}): Promise<ExpenseStats> {
  "use cache";
  enrollToCaching({
    model: "Expense",
    orgId: organizationId,
  });

  const now = new Date();
  const startOfMonthDate = startOfMonth(now);
  const endOfMonthDate = endOfMonth(now);

  const [totalExpenses, totalAmountResult, thisMonthAmountResult] =
    await Promise.all([
      prisma.expense.count({
        where: {
          organizationId,
        },
      }),
      prisma.expense.aggregate({
        where: {
          organizationId,
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.expense.aggregate({
        where: {
          organizationId,
          date: {
            gte: startOfMonthDate,
            lte: endOfMonthDate,
          },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

  const totalAmount = totalAmountResult._sum.amount || 0;
  const thisMonthAmount = thisMonthAmountResult._sum.amount || 0;

  return {
    totalExpenses,
    totalAmount,
    thisMonthAmount,
  };
}
