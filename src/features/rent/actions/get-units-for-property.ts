"use server"

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import z from "zod";
import { getActiveRentWhereClause } from "@/shared/utils/db";
import { enrollToCaching } from "@/services/caching/utils";

const Schema = z.object({
  propertyId: z.string(),
});

export const getUnitsForProperty = actionClient
  .inputSchema(Schema)
  .use(
    authorize({
      rent: ["read"],
    })
  )
  .action(async ({ parsedInput: { propertyId }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      await logActivity({
        action: "Tried to access units without permission",
        status: "UNAUTHORIZED",
        entityType: "Unit",
        metadata: ctx,
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
      return {
        success: false as const,
        message: "You do not have permission to view units.",
        logged: true as const,
      };
    }

    try {
      const units = await fetchUnitsWithCaching({
        propertyId,
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true as const,
        message: "Units fetched successfully",
        logged: false as const,
        payload: units,
        pagination: false as const,
      };
    } catch (error) {
      console.error("Error fetching units:", error);
      await logActivity({
        action: "Failed to retrieve units for property due to database error",
        status: "FAILED",
        entityType: "Unit",
        metadata: {
          propertyId,
          error: error instanceof Error ? error.message : String(error),
        },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
      return {
        success: false as const,
        message: "Failed to fetch units",
        logged: true as const,
      };
    }
  });

async function fetchUnitsWithCaching({
  propertyId,
  organizationId,
}: {
  propertyId: string;
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([
    { model: "Unit", orgId: organizationId },
    {
      model: "Property",
      orgId: organizationId,
      id: isNaN(Number(propertyId)) ? undefined : Number(propertyId),
    },
    { model: "Rent", orgId: organizationId },
  ]);

  const where =
    propertyId !== "all"
      ? {
          property: {
            id: Number(propertyId),
            organizationId: organizationId,
          },
        }
      : { property: { organizationId: organizationId } };

  const units = await prisma.unit.findMany({
    where,
    include: {
      property: true,
      rentHistory: {
        where: {
          ...getActiveRentWhereClause(),
        },
        select: {
          amount: true,
          validFrom: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const furthestRentsInFuture = await prisma.rent.findMany({
    where: {
      unitId: { in: units.map((u) => u.id) },
      validFrom: {
        gt: new Date(),
      },
    },
    orderBy: {
      validFrom: "desc", // newest (furthest) dates first
    },
  });
  const rentMap = new Map<number, { amount: number; validFrom: Date }>();
  for (const rent of furthestRentsInFuture) {
    if (!rentMap.has(rent.unitId)) {
      rentMap.set(rent.unitId, {
        amount: rent.amount,
        validFrom: rent.validFrom,
      });
    }
  }

  console.log(JSON.stringify(units, null, 2), "fetched units from DB");

  return units.map((unit) => {
    const latestFutureRent = rentMap.get(unit.id);
    return {
      id: unit.id,
      property: unit.property,
      name: unit.name,
      label: `${unit.name} (${unit.property.name})`,
      currentRent: unit.rentHistory[0] || null,
      latestRent: latestFutureRent || unit.rentHistory[0] || null,
    };
  });
}

export default getUnitsForProperty;
