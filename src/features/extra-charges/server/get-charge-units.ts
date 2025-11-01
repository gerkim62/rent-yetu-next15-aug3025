import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";

const schema = z.object({
  chargeId: z.number(),
});

export const getChargeUnits = actionClient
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
      const chargeData = await fetchChargeUnitsWithCaching({
        organizationId: ctx.organization.organizationId,
        chargeId: parsedInput.chargeId,
      });

      if (!chargeData) {
        return {
          success: false,
          message: "Charge not found",
          logged: false,
        };
      }

      // Format units for UI
      const units = chargeData.unitExtraCharge.map((uc) => {
        const latestPrice = uc.priceHistory[0];
        const totalPaid = uc.payments.reduce((sum, p) => sum + p.amount, 0);
        const now = new Date();
        const isActive = !uc.activeUntil || uc.activeUntil > now;

        return {
          id: uc.id,
          unitId: uc.unit.id,
          unitName: uc.unit.name,
          property: {
            id: uc.unit.property.id,
            name: uc.unit.property.name,
            location: uc.unit.property.location,
          },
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
          assignedAt: uc.createdAt,
        };
      });

      return {
        success: true,
        message: "Charge units fetched successfully",
        payload: {
          charge: {
            id: chargeData.id,
            name: chargeData.name,
            description: chargeData.description,
            frequency: chargeData.frequency,
          },
          units,
        },
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching charge units:", error);
      return {
        success: false,
        message: "Failed to fetch units for this charge",
        logged: false,
      };
    }
  });

async function fetchChargeUnitsWithCaching({
  organizationId,
  chargeId,
}: {
  organizationId: string;
  chargeId: number;
}) {
  "use cache";
  enrollToCaching({
    model: "ExtraCharge",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });

  return prisma.extraCharge.findFirst({
    where: {
      id: chargeId,
      organizationId,
    },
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
      unitExtraCharge: {
        select: {
          id: true,
          createdAt: true,
          activeUntil: true,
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
        orderBy: [
          {
            unit: {
              property: {
                name: "asc",
              },
            },
          },
          {
            unit: {
              name: "asc",
            },
          },
        ],
      },
    },
  });
}
