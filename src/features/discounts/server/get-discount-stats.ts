import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { startOfMonth, endOfMonth } from "date-fns";
import { enrollToCaching } from "@/services/caching/utils";
import { TransactionType } from "@prisma/client";

export const getDiscountStats = actionClient
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access discount stats without permission",
          status: "UNAUTHORIZED",
          entityType: "Transaction",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view discount statistics.",
        logged: true,
      } as const;
    }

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
      after(async () => {
        await logActivity({
          action:
            "Failed to retrieve discount statistics due to database error",
          status: "FAILED",
          entityType: "Transaction",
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
        message: "Failed to fetch discount stats",
        logged: true,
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
