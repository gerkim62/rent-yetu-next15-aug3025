import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";

const schema = z.object({
  unitId: z.number(),
});

export const getUnitCharges = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .schema(schema)
  .action(async ({ ctx, parsedInput }) => {
    try {
      const unitData = await fetchUnitChargesWithCaching({
        organizationId: ctx.organization.organizationId,
        unitId: parsedInput.unitId,
      });

      if (!unitData) {
        return {
          success: false,
          message: "Unit not found",
          logged: false,
        };
      }

      // Format charges for UI
      const charges = unitData.extraCharges.map((uc) => {
        const latestPrice = uc.priceHistory[0];
        const totalPaid = uc.payments.reduce((sum, p) => sum + p.amount, 0);
        const now = new Date();
        const isActive = !uc.activeUntil || uc.activeUntil > now;

        return {
          id: uc.id,
          extraChargeId: uc.extraCharge.id,
          name: uc.extraCharge.name,
          description: uc.extraCharge.description,
          frequency: uc.extraCharge.frequency,
          currentAmount: latestPrice?.amount ?? 0,
          effectiveSince: latestPrice?.effectiveSince ?? uc.createdAt,
          totalPaid,
          paymentsCount: uc.payments.length,
          lastPayment: uc.payments[0]
            ? {
                amount: uc.payments[0].amount,
                paidAt: uc.payments[0].paidAt,
                method: uc.payments[0].method,
              }
            : null,
          activeUntil: uc.activeUntil,
          isActive,
          createdAt: uc.createdAt,
        };
      });

      // Get available charges (charges not yet assigned to this unit)
      const assignedChargeIds = unitData.extraCharges.map(
        (uc) => uc.extraCharge.id
      );
      const allCharges = await prisma.extraCharge.findMany({
        where: {
          organizationId: ctx.organization.organizationId,
        },
        select: {
          id: true,
          name: true,
          description: true,
        },
      });

      const availableCharges = allCharges.filter(
        (charge) => !assignedChargeIds.includes(charge.id)
      );

      return {
        success: true,
        message: "Unit charges fetched successfully",
        payload: {
          unit: {
            id: unitData.id,
            name: unitData.name,
            property: {
              id: unitData.property.id,
              name: unitData.property.name,
              location: unitData.property.location,
            },
          },
          charges,
          availableCharges,
        },
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching unit charges:", error);
      return {
        success: false,
        message: "Failed to fetch unit charges",
        logged: false,
      };
    }
  });

async function fetchUnitChargesWithCaching({
  organizationId,
  unitId,
}: {
  organizationId: string;
  unitId: number;
}) {
  "use cache";
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });

  return prisma.unit.findFirst({
    where: {
      id: unitId,
      property: {
        organizationId,
      },
    },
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
      extraCharges: {
        select: {
          id: true,
          createdAt: true,
          activeUntil: true,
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
          priceHistory: {
            select: {
              amount: true,
              effectiveSince: true,
            },
            orderBy: {
              effectiveSince: "desc",
            },
            take: 1,
          },
          payments: {
            select: {
              amount: true,
              paidAt: true,
              method: true,
            },
            orderBy: {
              paidAt: "desc",
            },
            take: 5,
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
}
