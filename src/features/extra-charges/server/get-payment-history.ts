"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { z } from "zod";

const schema = z.object({
  unitExtraChargeId: z.number().int().positive(),
  tenancyId: z.number().int().positive().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
});

export const getPaymentHistory = actionClient
  .use(
    authorize(
      {
        payment: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(schema)
  .action(async ({ ctx, parsedInput }) => {
    try {
      const { unitExtraChargeId, tenancyId, page, limit } = parsedInput;
      const skip = (page - 1) * limit;

      const { paymentData, totalCount } = await fetchPaymentHistoryWithCaching({
        organizationId: ctx.organization.organizationId,
        unitExtraChargeId,
        tenancyId,
        skip,
        limit,
      });

      if (!paymentData) {
        return {
          success: false,
          message: "Unit extra charge not found",
          logged: false,
        } as const;
      }

      // Format payments for UI
      const payments = paymentData.payments.map((payment) => ({
        id: payment.id,
        amount: payment.amount,
        paidAt: payment.paidAt,
        method: payment.method,
        type: payment.type,
        description: payment.description,
        reference: payment.reference,
        tenancyId: payment.tenancyId,
        tenant: {
          id: payment.tenancy.tenant.id,
          name: payment.tenancy.tenant.name,
          email: payment.tenancy.tenant.email,
        },
        tenancy: {
          id: payment.tenancy.id,
          assignedAt: payment.tenancy.assignedAt,
          removedAt: payment.tenancy.removedAt,
          isActive:
            !payment.tenancy.removedAt ||
            payment.tenancy.removedAt > new Date(),
        },
        createdAt: payment.createdAt,
      }));

      // Get all tenancies for this unit (for filter dropdown)
      const allTenancies = paymentData.unit.tenancies.map((tenancy) => ({
        id: tenancy.id,
        tenant: {
          id: tenancy.tenant.id,
          name: tenancy.tenant.name,
        },
        assignedAt: tenancy.assignedAt,
        removedAt: tenancy.removedAt,
        isActive: !tenancy.removedAt || tenancy.removedAt > new Date(),
      }));

      return {
        success: true,
        message: "Payment history fetched successfully",
        payload: {
          unitExtraCharge: {
            id: paymentData.id,
            extraCharge: {
              id: paymentData.extraCharge.id,
              name: paymentData.extraCharge.name,
            },
            unit: {
              id: paymentData.unit.id,
              name: paymentData.unit.name,
            },
          },
          payments,
          tenancies: allTenancies,
        },
        pagination: createPaginationMeta({
          page,
          limit,
          total: totalCount,
        }),
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error fetching payment history:", error);
      return {
        success: false,
        message: "Failed to fetch payment history",
        logged: false,
      } as const;
    }
  });

async function fetchPaymentHistoryWithCaching({
  organizationId,
  unitExtraChargeId,
  tenancyId,
  skip,
  limit,
}: {
  organizationId: string;
  unitExtraChargeId: number;
  tenancyId?: number;
  skip: number;
  limit: number;
}) {
  "use cache";
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "ExtraChargePayment",
    orgId: organizationId,
  });

  const whereClause = {
    id: unitExtraChargeId,
    unit: {
      property: {
        organizationId,
      },
    },
  };

  const paymentWhereClause = tenancyId ? { tenancyId } : undefined;

  // Get total count of payments (for pagination)
  const unitExtraCharge = await prisma.unitExtraCharge.findFirst({
    where: whereClause,
    select: {
      _count: {
        select: {
          payments: {
            where: paymentWhereClause,
          },
        },
      },
    },
  });

  const totalCount = unitExtraCharge?._count.payments ?? 0;

  // Get paginated data
  const paymentData = await prisma.unitExtraCharge.findFirst({
    where: whereClause,
    select: {
      id: true,
      extraCharge: {
        select: {
          id: true,
          name: true,
        },
      },
      unit: {
        select: {
          id: true,
          name: true,
          tenancies: {
            select: {
              id: true,
              assignedAt: true,
              removedAt: true,
              tenant: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
            orderBy: {
              assignedAt: "desc",
            },
          },
        },
      },
      payments: {
        where: paymentWhereClause,
        select: {
          id: true,
          amount: true,
          paidAt: true,
          method: true,
          type: true,
          description: true,
          reference: true,
          tenancyId: true,
          tenancy: {
            select: {
              id: true,
              assignedAt: true,
              removedAt: true,
              tenant: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
          createdAt: true,
        },
        orderBy: {
          paidAt: "desc",
        },
        skip,
        take: limit,
      },
    },
  });

  return { paymentData, totalCount };
}
