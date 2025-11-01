"use server"
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";

const schema = z.object({
  unitExtraChargeId: z.number().int().positive(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(50).default(10),
});

export const getPriceHistory = actionClient
  .use(
    authorize({
      property: ["read"],
    })
  )
  .inputSchema(schema)
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    try {
      const { unitExtraChargeId, page, limit } = parsedInput;
      const skip = (page - 1) * limit;

      // Fetch price history with pagination
      const [priceHistoryData, totalCount] = await Promise.all([
        fetchPriceHistoryWithCaching({
          organizationId: ctx.organization.organizationId,
          unitExtraChargeId,
          skip,
          limit,
        }),
        countPriceHistoryWithCaching({
          organizationId: ctx.organization.organizationId,
          unitExtraChargeId,
        }),
      ]);

      if (!priceHistoryData) {
        return {
          success: false,
          message: "Charge assignment not found",
          logged: false,
        } as const;
      }

      const { unitExtraCharge, prices } = priceHistoryData;

      // Calculate duration for each price
      const pricesWithDuration = prices.map((price) => {
        const startDate = new Date(price.effectiveSince);
        const endDate = price.effectiveUntil
          ? new Date(price.effectiveUntil)
          : new Date();
        const durationDays = Math.floor(
          (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        return {
          id: price.id,
          amount: price.amount,
          effectiveSince: price.effectiveSince,
          effectiveUntil: price.effectiveUntil,
          isActive: price.effectiveUntil === null,
          durationDays,
        };
      });

      const totalPages = Math.ceil(totalCount / limit);

      return {
        success: true,
        message: "Price history fetched successfully",
        payload: {
          prices: pricesWithDuration,
          chargeName: unitExtraCharge.extraCharge.name,
          unitName: unitExtraCharge.unit.name,
        },
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error fetching price history:", error);
      return {
        success: false,
        message: "Failed to fetch price history",
        logged: false,
      } as const;
    }
  });

async function fetchPriceHistoryWithCaching({
  organizationId,
  unitExtraChargeId,
  skip,
  limit,
}: {
  organizationId: string;
  unitExtraChargeId: number;
  skip: number;
  limit: number;
}) {
  "use cache";
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });

  // First verify the unit extra charge exists and belongs to the organization
  const unitExtraCharge = await prisma.unitExtraCharge.findFirst({
    where: {
      id: unitExtraChargeId,
      unit: {
        property: {
          organizationId,
        },
      },
    },
    select: {
      id: true,
      unit: {
        select: {
          name: true,
        },
      },
      extraCharge: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!unitExtraCharge) {
    return null;
  }

  // Fetch paginated price history
  const prices = await prisma.unitExtraChargePrice.findMany({
    where: {
      unitExtraChargeId,
    },
    select: {
      id: true,
      amount: true,
      effectiveSince: true,
      effectiveUntil: true,
      createdAt: true,
    },
    orderBy: {
      effectiveSince: "desc",
    },
    skip,
    take: limit,
  });

  return {
    unitExtraCharge,
    prices,
  };
}

async function countPriceHistoryWithCaching({
  organizationId,
  unitExtraChargeId,
}: {
  organizationId: string;
  unitExtraChargeId: number;
}) {
  "use cache";
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });

  return prisma.unitExtraChargePrice.count({
    where: {
      unitExtraChargeId,
      unitExtraCharge: {
        unit: {
          property: {
            organizationId,
          },
        },
      },
    },
  });
}
