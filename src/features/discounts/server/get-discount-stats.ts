import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { zonedStartOfMonth, zonedEndOfMonth } from "@/lib/zoned-date-helpers";
import { enrollToCaching } from "@/services/caching/utils";
import { PaymentType } from "@prisma/client";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { getDiscountsSchema } from "../schemas/get-discounts";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

export const getDiscountStats = actionClient
  .inputSchema(getDiscountsSchema.omit({ page: true, limit: true, q: true }))
  .use(
    authorize(
      {
        discount: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { propertyId, tenantStatus }, ctx }) => {
    try {
      const stats = await fetchDiscountStatsWithCaching({
        organizationId: ctx.organization.organizationId,
        propertyId,
        tenantStatus,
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
  propertyId,
  tenantStatus,
}: {
  organizationId: string;
  propertyId: number | undefined;
  tenantStatus: string;
}) {
  "use cache";
  enrollToCaching({
    model: "RentPayment",
    orgId: organizationId,
  });

  const now = new Date();
  const monthStart = zonedStartOfMonth(now, LOCAL_TIMEZONE);
  const monthEnd = zonedEndOfMonth(now, LOCAL_TIMEZONE);

  const baseWhere = {
    tenancy: {
      unit: {
        property: {
          organizationId,
          ...(propertyId ? { id: propertyId } : {}),
        },
      },
      ...(tenantStatus === "active"
        ? getActiveTenancyWhereClause()
        : tenantStatus === "inactive"
          ? { NOT: getActiveTenancyWhereClause() }
          : {}),
    },
    type: PaymentType.VIRTUAL,
  };

  const [totalStats, thisMonthStats, tenantsWithDiscounts] = await Promise.all([
    prisma.rentPayment.aggregate({
      _sum: { amount: true },
      _count: true,
      where: baseWhere,
    }),
    prisma.rentPayment.aggregate({
      _sum: { amount: true },
      _count: true,
      where: {
        ...baseWhere,
        paidAt: { gte: monthStart, lte: monthEnd },
      },
    }),
    prisma.rentPayment.groupBy({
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
