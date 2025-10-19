import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { zonedStartOfMonth, zonedEndOfMonth } from "@/lib/zoned-date-helpers";
import { enrollToCaching } from "@/services/caching/utils";
import { TransactionType } from "@prisma/client";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

export const getDiscountStats = actionClient
  .use(
    authorize(
      {
        discount: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    try {
      const stats = await fetchDiscountStatsWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true,
        message: "Discount stats fetched successfully",
        logged: false,
        payload: stats,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error fetching discount stats:", error);
      return {
        success: false,
        message: "Failed to fetch discount stats",
        logged: false,
      } as const;
    }
  });

async function fetchDiscountStatsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Transaction",
    orgId: organizationId,
  });

  const now = new Date();
  const monthStart = zonedStartOfMonth(now, LOCAL_TIMEZONE);
  const monthEnd = zonedEndOfMonth(now, LOCAL_TIMEZONE);

  const baseWhere = {
    tenancy: {
      unit: {
        property: { organizationId },
      },
    },
    type: TransactionType.VIRTUAL,
  };

  const [totalStats, thisMonthStats, tenantsWithDiscounts] = await Promise.all([
    prisma.transaction.aggregate({
      _sum: { amount: true },
      _count: true,
      where: baseWhere,
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      _count: true,
      where: {
        ...baseWhere,
        paidAt: { gte: monthStart, lte: monthEnd },
      },
    }),
    prisma.transaction.groupBy({
      by: ["tenancyId"],
      where: baseWhere,
      _count: true,
    }),
  ]);

  return {
    totalDiscounts: totalStats._count || 0,
    totalAmount: totalStats._sum.amount || 0,
    thisMonthAmount: thisMonthStats._sum.amount || 0,
    thisMonthCount: thisMonthStats._count || 0,
    tenantsWithDiscounts: tenantsWithDiscounts.length,
  };
}

export default getDiscountStats;
