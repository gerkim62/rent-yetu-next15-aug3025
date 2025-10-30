import actionClient from "@/lib/safe-action";
import "server-only";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { zonedStartOfMonth, zonedEndOfMonth } from "@/lib/zoned-date-helpers";
import { enrollToCaching } from "@/services/caching/utils";
import z from "zod";
import { PaymentType, Prisma, PaymentMethod } from "@prisma/client";
import {
  getActiveRentWhereClause,
  getActiveTenancyWhereClause,
} from "@/shared/utils/db";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

export const getPayments = actionClient
  .inputSchema(
    z.object({
      ...PaginationInputSchema.in.shape,
      search: z.string().catch(""),
      method: z.enum(PaymentMethod).nullable(),
    })
  )
  .use(
    authorize(
      {
        payment: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { page, limit, search, method }, ctx }) => {
    // Determine date range for current month for aggregate stats
    const now = new Date();
    const monthStart = zonedStartOfMonth(now, LOCAL_TIMEZONE);
    // endOfMonth gives last moment; use lt end + 1ms by adding 1 day boundary pattern with <=, simpler: use gte monthStart and lte endOfMonth
    const monthEnd = zonedEndOfMonth(now, LOCAL_TIMEZONE);

    try {
      const {
        payments,
        totalPaymentsAllTime,
        monthAggregate,
        activeTenancies,
        totalAmountAllTimeAgg,
      } = await fetchPaymentsWithCaching({
        organizationId: ctx.organization.organizationId,
        page,
        limit,
        monthStart,
        monthEnd,
        search: search.trim(),
        method,
      });

      // Compute totals for the current page (not all time)
      const totalAmountReceivedOnPage = payments.reduce(
        (sum, p) => sum + (p.amount || 0),
        0
      );

      const stats = {
        thisMonthAmount: monthAggregate._sum.amount || 0,
        thisMonthCount: monthAggregate._count || 0,
        totalPaymentsAllTime,
        totalAmountAllTime: totalAmountAllTimeAgg._sum.amount || 0,
        pageAmount: totalAmountReceivedOnPage,
      } as const;

      return {
        success: true,
        message: "Payments fetched successfully",
        logged: false,
        payload: payments,
        tenancies: activeTenancies,
        stats,
        pagination: {
          page,
          limit,
          total: totalPaymentsAllTime,
          totalPages: Math.ceil(totalPaymentsAllTime / limit),
          hasNext: page * limit < totalPaymentsAllTime,
          hasPrev: page > 1,
        },
      } as const;
    } catch (error) {
      console.error("Error fetching payments:", error);
      return {
        success: false,
        message: "Failed to fetch payments",
        logged: false,
      } as const;
    }
  });

async function fetchPaymentsWithCaching({
  organizationId,
  page,
  limit,
  monthStart,
  monthEnd,
  search,
  method,
}: {
  organizationId: string;
  page: number;
  limit: number;
  monthStart: Date;
  monthEnd: Date;
  search: string;
  method: PaymentMethod | null;
}) {
  "use cache";
  enrollToCaching({
    model: "RentPayment",
    orgId: organizationId,
  });

  const searchConditions: Prisma.RentPaymentWhereInput[] = [];
  if (search) {
    searchConditions.push(
      { description: { contains: search, mode: "insensitive" } },
      {
        tenancy: {
          tenant: { name: { contains: search, mode: "insensitive" } },
        },
      },
      {
        tenancy: { unit: { name: { contains: search, mode: "insensitive" } } },
      },
      {
        tenancy: {
          unit: {
            property: { name: { contains: search, mode: "insensitive" } },
          },
        },
      }
    );
  }
  if (search && !isNaN(parseFloat(search))) {
    searchConditions.push({ amount: { equals: parseFloat(search) } });
  }

  const baseWhere = {
    tenancy: {
      unit: {
        property: { organizationId },
      },
    },
    type: PaymentType.REAL,
  };

  const [
    payments,
    totalPaymentsAllTime,
    monthAggregate,
    activeTenancies,
    totalAmountAllTimeAgg,
  ] = await Promise.all([
    prisma.rentPayment.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { paidAt: "desc" },
      where: {
        ...baseWhere,
        ...(method
          ? {
              method: {
                equals: method,
              },
            }
          : {}),
        ...(searchConditions.length > 0 && { OR: searchConditions }),
      },
      include: {
        tenancy: {
          select: {
            id: true,
            tenant: {
              select: { id: true, name: true, email: true, phone: true },
            },
            unit: {
              select: {
                id: true,
                name: true,
                rentHistory: {
                  take: 1,
                  orderBy: { createdAt: "desc" },
                  where: { ...getActiveRentWhereClause() },
                },
                property: {
                  select: { id: true, name: true, location: true },
                },
              },
            },
          },
        },
      },
    }),
    prisma.rentPayment.count({
      where: baseWhere,
    }),
    prisma.rentPayment.aggregate({
      _sum: { amount: true },
      _count: true,
      where: {
        ...baseWhere,
        paidAt: { gte: monthStart, lte: monthEnd },
        amount: { gt: 0 },
      },
    }),
    prisma.tenancy.findMany({
      where: {
        ...getActiveTenancyWhereClause(),
        unit: {
          property: { organizationId },
        },
      },
      select: {
        id: true,
        tenant: { select: { name: true } },
        unit: {
          select: {
            name: true,
            property: { select: { name: true } },
          },
        },
      },
      orderBy: { id: "desc" },
    }),
    prisma.rentPayment.aggregate({
      _sum: { amount: true },
      where: { ...baseWhere, amount: { gt: 0 } },
    }),
  ]);

  return {
    payments,
    totalPaymentsAllTime,
    monthAggregate,
    activeTenancies,
    totalAmountAllTimeAgg,
  };
}

export default getPayments;
