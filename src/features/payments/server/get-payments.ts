import actionClient from "@/lib/safe-action";
import "server-only";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { startOfMonth, endOfMonth } from "date-fns";
import { enrollToCaching } from "@/services/caching/utils";
import z from "zod";
import { TransactionType, Prisma, TransactionMethod } from "@prisma/client";
import { getActiveRentWhereClause } from "@/shared/utils/db";

export const getPayments = actionClient
  .inputSchema(
    z.object({
      ...PaginationInputSchema.in.shape,
      search: z.string().catch(""),
      method: z.enum(TransactionMethod).nullable(),
    })
  )
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ parsedInput: { page, limit, search, method }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access payments without permission",
          status: "UNAUTHORIZED",
          entityType: "Payment",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view payments.",
        logged: true,
      } as const;
    }

    // Determine date range for current month for aggregate stats
    const now = new Date();
    const monthStart = startOfMonth(now);
    // endOfMonth gives last moment; use lt end + 1ms by adding 1 day boundary pattern with <=, simpler: use gte monthStart and lte endOfMonth
    const monthEnd = endOfMonth(now);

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
      after(async () => {
        await logActivity({
          action: "Failed to retrieve payments list due to database error",
          status: "FAILED",
          entityType: "Payment",
          metadata: {
            filters: { search, method, page, limit },
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to fetch payments",
        logged: true,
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
  method: TransactionMethod | null;
}) {
  "use cache";
  enrollToCaching({
    model: "Transaction",
    orgId: organizationId,
  });

  const searchConditions: Prisma.TransactionWhereInput[] = [];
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
    type: TransactionType.REAL,
  };

  const [
    payments,
    totalPaymentsAllTime,
    monthAggregate,
    activeTenancies,
    totalAmountAllTimeAgg,
  ] = await Promise.all([
    prisma.transaction.findMany({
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
    prisma.transaction.count({
      where: baseWhere,
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      _count: true,
      where: { ...baseWhere, paidAt: { gte: monthStart, lte: monthEnd } },
    }),
    prisma.tenancy.findMany({
      where: {
        removedAt: null,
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
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: baseWhere,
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
