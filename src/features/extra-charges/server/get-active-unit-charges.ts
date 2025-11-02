"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";

/**
 * Cached function to fetch active unit charges
 */
async function fetchActiveUnitChargesWithCaching(organizationId: string) {
  "use cache";
  
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });

  const unitCharges = await prisma.unitExtraCharge.findMany({
    where: {
      unit: {
        property: {
          organizationId,
        },
      },
      // Only active charges (no expiry or expiry in future)
      OR: [{ activeUntil: null }, { activeUntil: { gt: new Date() } }],
    },
    select: {
      id: true,
      unit: {
        select: {
          id: true,
          name: true,
          property: {
            select: {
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
      priceHistory: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          amount: true,
        },
      },
    },
    orderBy: [{ unit: { name: "asc" } }, { extraCharge: { name: "asc" } }],
  });

  return unitCharges.map((uc) => ({
    id: uc.id,
    name: uc.extraCharge.name,
    unit: {
      id: uc.unit.id,
      name: uc.unit.name,
      propertyName: uc.unit.property.name,
    },
    currentAmount: uc.priceHistory[0]?.amount ?? 0,
  }));
}

/**
 * Get all active unit extra charges for bulk payment recording
 */
export const getActiveUnitCharges = actionClient
  .use(
    authorize(
      {
        payment: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    const organizationId = ctx.organization.id;
    const charges = await fetchActiveUnitChargesWithCaching(organizationId);

    return {
      success: true,
      message: "Active unit charges fetched",
      payload: charges,
      pagination: false,
      logged: false,
    };
  });
