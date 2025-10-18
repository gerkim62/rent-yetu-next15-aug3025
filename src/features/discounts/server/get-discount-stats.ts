import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { startOfMonth, endOfMonth } from "date-fns";
import { fromZonedTime } from "date-fns-tz";
import { getTimezone } from "@/shared/utils/date";
import { enrollToCaching } from "@/services/caching/utils";
import { TransactionType } from "@prisma/client";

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

  const now = fromZonedTime(new Date(), getTimezone());
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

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
