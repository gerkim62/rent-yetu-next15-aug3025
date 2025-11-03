import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";

const schema = z.object({
  chargeId: z.number(),
});

export const getAvailableUnitsForCharge = actionClient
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
      const availableUnits = await fetchAvailableUnitsWithCaching({
        organizationId: ctx.organization.organizationId,
        chargeId: parsedInput.chargeId,
      });

      return {
        success: true,
        message: "Available units fetched successfully",
        payload: availableUnits,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching available units:", error);
      return {
        success: false,
        message: "Failed to fetch available units",
        logged: false,
      };
    }
  });

async function fetchAvailableUnitsWithCaching({
  organizationId,
  chargeId,
}: {
  organizationId: string;
  chargeId: number;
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

  // Get all units that don't have this charge assigned
  const allUnits = await prisma.unit.findMany({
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
          name: true,
          location: true,
        },
      },
      extraCharges: {
        where: {
          extraChargeId: chargeId,
        },
        select: {
          id: true,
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

  // Filter out units that already have this charge
  return allUnits
    .filter((unit) => unit.extraCharges.length === 0)
    .map((unit) => ({
      id: unit.id,
      name: unit.name,
      propertyName: unit.property.name,
      propertyLocation: unit.property.location,
    }));
}
