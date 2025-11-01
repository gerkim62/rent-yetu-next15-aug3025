import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";

export const getExtraCharges = actionClient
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
      const extraCharges = await fetchExtraChargesWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      // Format for UI
      const formatted = extraCharges.map((ec) => ({
        id: ec.id,
        name: ec.name,
        description: ec.description,
        frequency: ec.frequency,
        unitsAssigned: ec._count.unitExtraCharge,
        createdAt: ec.createdAt,
      }));

      return {
        success: true,
        message: "Extra charges fetched successfully",
        payload: formatted,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching extra charges:", error);
      return {
        success: false,
        message: "Failed to fetch extra charges",
        logged: false,
      };
    }
  });

async function fetchExtraChargesWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "ExtraCharge",
    orgId: organizationId,
  });

  return prisma.extraCharge.findMany({
    where: {
      organizationId,
    },
    select: {
      id: true,
      name: true,
      description: true,
      slug: true,
      createdAt: true,
      frequency: {
        select: {
          type: true,
          interval: true,
        },
      },
      _count: {
        select: {
          unitExtraCharge: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
