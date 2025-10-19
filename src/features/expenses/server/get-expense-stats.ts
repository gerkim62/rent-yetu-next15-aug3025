import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import "server-only";
import { zonedStartOfMonth, zonedEndOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

export type ExpenseStats = {
  totalExpenses: number;
  totalAmount: number;
  thisMonthAmount: number;
};

export const getExpenseStats = actionClient
  .use(
    authorize(
      {
        expense: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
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
      return {
        success: false,
        message: "Failed to fetch expense stats",
        logged: false,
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
  const startOfMonthDate = zonedStartOfMonth(now, LOCAL_TIMEZONE);
  const endOfMonthDate = zonedEndOfMonth(now, LOCAL_TIMEZONE);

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
