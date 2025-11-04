"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { SearchQuerySchema } from "@/shared/schemas/search";
import { Prisma, PaymentMethod } from "@prisma/client";
import { z } from "zod";
import { paymentFiltersSchema } from "../schemas/payment-filters";

const schema = z.object({
  ...PaginationInputSchema.in.shape,
  ...SearchQuerySchema.shape,
  ...paymentFiltersSchema.shape,
});

export const getExtraChargePayments = actionClient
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
      const {
        page,
        limit,
        q,
        unitId,
        extraChargeId,
        tenancyId,
        method,
        dateFrom,
        dateTo,
      } = parsedInput;
      const skip = (page - 1) * limit;

      const { payments, totalCount, filterOptions } =
        await fetchPaymentsWithCaching({
          organizationId: ctx.organization.organizationId,
          skip,
          limit,
          search: q.trim(),
          unitId,
          extraChargeId,
          tenancyId,
          method,
          dateFrom,
          dateTo,
        });

      return {
        success: true,
        message: "Payments fetched successfully",
        payload: {
          payments,
          filterOptions,
        },
        pagination: createPaginationMeta({
          page,
          limit,
          total: totalCount,
        }),
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error fetching extra charge payments:", error);
      return {
        success: false,
        message: "Failed to fetch payments",
        logged: false,
      } as const;
    }
  });

async function fetchPaymentsWithCaching({
  organizationId,
  skip,
  limit,
  search,
  unitId,
  extraChargeId,
  tenancyId,
  method,
  dateFrom,
  dateTo,
}: {
  organizationId: string;
  skip: number;
  limit: number;
  search: string;
  unitId?: number;
  extraChargeId?: number;
  tenancyId?: number;
  method?: PaymentMethod;
  dateFrom?: Date;
  dateTo?: Date;
}) {
  "use cache";
  enrollToCaching({
    model: "ExtraChargePayment",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });

  // Build where clause
  const whereClause: Prisma.ExtraChargePaymentWhereInput = {
    unitExtraCharge: {
      unit: {
        property: {
          organizationId,
        },
      },
      ...(unitId && { unitId }),
      ...(extraChargeId && { extraChargeId }),
    },
    ...(tenancyId && { tenancyId }),
    ...(method && { method }),
    ...(dateFrom && dateTo
      ? {
          paidAt: {
            gte: dateFrom,
            lte: dateTo,
          },
        }
      : dateFrom
        ? { paidAt: { gte: dateFrom } }
        : dateTo
          ? { paidAt: { lte: dateTo } }
          : {}),
  };

  // Add search filter if provided
  if (search) {
    whereClause.OR = [
      {
        reference: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        description: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        tenancy: {
          tenant: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        unitExtraCharge: {
          unit: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
      {
        unitExtraCharge: {
          extraCharge: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
    ];
  }

  // Get total count
  const totalCount = await prisma.extraChargePayment.count({
    where: whereClause,
  });

  // Get paginated payments
  const payments = await prisma.extraChargePayment.findMany({
    where: whereClause,
    select: {
      id: true,
      amount: true,
      paidAt: true,
      method: true,
      type: true,
      description: true,
      reference: true,
      createdAt: true,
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
      unitExtraCharge: {
        select: {
          id: true,
          unit: {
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
          extraCharge: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      paidAt: "desc",
    },
    skip,
    take: limit,
  });

  // Get filter options (units, charges, tenants with active charges)
  const filterOptions = await fetchFilterOptions(organizationId);

  return { payments, totalCount, filterOptions };
}

async function fetchFilterOptions(organizationId: string) {
  "use cache";
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "ExtraCharge",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Tenancy",
    orgId: organizationId,
  });

  // Get all units with active charges
  const units = await prisma.unit.findMany({
    where: {
      property: {
        organizationId,
      },
      extraCharges: {
        some: {},
      },
    },
    select: {
      id: true,
      name: true,
      property: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  // Get all extra charges in use
  const charges = await prisma.extraCharge.findMany({
    where: {
      organizationId,
      unitExtraCharge: {
        some: {},
      },
    },
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  // Get all tenancies with units that have charges
  const tenancies = await prisma.tenancy.findMany({
    where: {
      unit: {
        property: {
          organizationId,
        },
        extraCharges: {
          some: {},
        },
      },
    },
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
      unit: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      assignedAt: "desc",
    },
  });

  return {
    units,
    charges,
    tenancies,
  };
}
