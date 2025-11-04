"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";

const schema = z.object({
  unitChargeId: z.number().int().positive(),
});

export const getUnitCharge = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(schema)
  .action(async ({ ctx, parsedInput }) => {
    try {
      const { unitChargeId } = parsedInput;

      const unitCharge = await fetchUnitChargeWithCaching({
        organizationId: ctx.organization.organizationId,
        unitChargeId,
      });

      if (!unitCharge) {
        return {
          success: false,
          message: "Unit charge not found",
          pagination: false,
          logged: false,
        } as const;
      }

      // Calculate stats
      const totalPaid = unitCharge.payments.reduce(
        (sum, payment) => sum + payment.amount,
        0
      );

      // Get current price
      const currentPrice = unitCharge.priceHistory.find(
        (price) =>
          !price.effectiveUntil || new Date(price.effectiveUntil) > new Date()
      );

      return {
        success: true,
        message: "Unit charge fetched successfully",
        payload: {
          unitCharge: {
            id: unitCharge.id,
            activeUntil: unitCharge.activeUntil,
            isActive:
              !unitCharge.activeUntil ||
              new Date(unitCharge.activeUntil) > new Date(),
            createdAt: unitCharge.createdAt,
            extraCharge: {
              id: unitCharge.extraCharge.id,
              name: unitCharge.extraCharge.name,
              description: unitCharge.extraCharge.description,
              frequency: {
                type: unitCharge.extraCharge.frequency.type,
                interval: unitCharge.extraCharge.frequency.interval,
              },
            },
            unit: {
              id: unitCharge.unit.id,
              name: unitCharge.unit.name,
              property: {
                id: unitCharge.unit.property.id,
                name: unitCharge.unit.property.name,
                location: unitCharge.unit.property.location,
              },
            },
            currentPrice: currentPrice
              ? {
                  amount: currentPrice.amount,
                  effectiveSince: currentPrice.effectiveSince,
                  effectiveUntil: currentPrice.effectiveUntil,
                }
              : null,
            priceHistory: unitCharge.priceHistory.map((price) => ({
              id: price.id,
              amount: price.amount,
              effectiveSince: price.effectiveSince,
              effectiveUntil: price.effectiveUntil,
            })),
            payments: unitCharge.payments.map((payment) => ({
              id: payment.id,
              amount: payment.amount,
              paidAt: payment.paidAt,
              method: payment.method,
              type: payment.type,
              description: payment.description,
              reference: payment.reference,
              tenant: {
                id: payment.tenancy.tenant.id,
                name: payment.tenancy.tenant.name,
              },
              tenancy: {
                id: payment.tenancy.id,
                isActive:
                  !payment.tenancy.removedAt ||
                  new Date(payment.tenancy.removedAt) > new Date(),
              },
            })),
            stats: {
              totalPaid,
              paymentsCount: unitCharge.payments.length,
              priceChanges: unitCharge.priceHistory.length,
            },
          },
        },
        pagination: false,
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error fetching unit charge:", error);
      return {
        success: false,
        message: "Failed to fetch unit charge",
        pagination: false,
        logged: false,
      } as const;
    }
  });

async function fetchUnitChargeWithCaching({
  organizationId,
  unitChargeId,
}: {
  organizationId: string;
  unitChargeId: number;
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
  enrollToCaching({
    model: "UnitExtraChargePrice",
    orgId: organizationId,
  });

  const unitCharge = await prisma.unitExtraCharge.findFirst({
    where: {
      id: unitChargeId,
      unit: {
        property: {
          organizationId,
        },
      },
    },
    select: {
      id: true,
      activeUntil: true,
      createdAt: true,
      extraCharge: {
        select: {
          id: true,
          name: true,
          description: true,
          frequency: {
            select: {
              type: true,
              interval: true,
            },
          },
        },
      },
      unit: {
        select: {
          id: true,
          name: true,
          property: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
        },
      },
      priceHistory: {
        select: {
          id: true,
          amount: true,
          effectiveSince: true,
          effectiveUntil: true,
        },
        orderBy: {
          effectiveSince: "desc",
        },
      },
      payments: {
        select: {
          id: true,
          amount: true,
          paidAt: true,
          method: true,
          type: true,
          description: true,
          reference: true,
          tenancy: {
            select: {
              id: true,
              removedAt: true,
              tenant: {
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
      },
    },
  });

  return unitCharge;
}
