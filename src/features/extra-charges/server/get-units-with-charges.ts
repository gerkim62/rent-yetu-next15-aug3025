import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";

export const getUnitsWithCharges = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    try {
      const [units, allCharges] = await Promise.all([
        fetchUnitsWithChargesWithCaching({
          organizationId: ctx.organization.organizationId,
        }),
        prisma.extraCharge.findMany({
          where: {
            organizationId: ctx.organization.organizationId,
          },
          select: {
            id: true,
            name: true,
            description: true,
          },
        }),
      ]);

      const now = new Date();

      // Format for UI
      const formatted = units.map((unit) => {
        const assignedChargeIds = unit.extraCharges.map(
          (ec) => ec.extraCharge.id
        );
        const availableCharges = allCharges.filter(
          (charge) => !assignedChargeIds.includes(charge.id)
        );
        const activeChargesCount = unit.extraCharges.filter(
          (ec) => !ec.activeUntil || ec.activeUntil > now
        ).length;

        return {
          id: unit.id,
          name: unit.name,
          property: {
            id: unit.property.id,
            name: unit.property.name,
            location: unit.property.location,
          },
          chargesCount: unit._count.extraCharges,
          activeChargesCount,
          availableCharges,
          charges: unit.extraCharges.map((ec) => ({
            id: ec.id,
            name: ec.extraCharge.name,
            currentAmount: ec.priceHistory[0]?.amount ?? 0,
          })),
          monthlyChargesTotal: unit.extraCharges
            .filter((ec) => ec.extraCharge.frequency.type === "MONTH")
            .reduce((sum, ec) => {
              const latestPrice = ec.priceHistory[0];
              return sum + (latestPrice?.amount ?? 0);
            }, 0),
          oneTimeChargesTotal: unit.extraCharges
            .filter((ec) => ec.extraCharge.frequency.type === "ONCE")
            .reduce((sum, ec) => {
              const latestPrice = ec.priceHistory[0];
              return sum + (latestPrice?.amount ?? 0);
            }, 0),
        };
      });

      return {
        success: true,
        message: "Units with charges fetched successfully",
        payload: formatted,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching units with charges:", error);
      return {
        success: false,
        message: "Failed to fetch units with charges",
        logged: false,
      };
    }
  });

async function fetchUnitsWithChargesWithCaching({
  organizationId,
}: {
  organizationId: string;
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

  return prisma.unit.findMany({
    where: {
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
      _count: {
        select: {
          extraCharges: true,
        },
      },
      extraCharges: {
        select: {
          id: true,
          activeUntil: true,
          extraCharge: {
            select: {
              id: true,
              name: true,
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
        },
      },
    },
    orderBy: [
      {
        property: {
          name: "asc",
        },
      },
      {
        name: "asc",
      },
    ],
  });
}
