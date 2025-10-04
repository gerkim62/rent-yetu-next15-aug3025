"use server"

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import z from "zod";
import { getActiveRentWhereClause } from "@/shared/utils/db";

const Schema = z.object({
  propertyId: z.string(),
});

export const getUnitsForProperty = actionClient
  .inputSchema(Schema)
  .use(
    authorize({
      property: ["read"],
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
      const where =
        propertyId !== "all"
          ? {
              property: {
                id: Number(propertyId),
                organizationId: ctx.organization.organizationId,
              },
            }
          : { property: { organizationId: ctx.organization.organizationId } };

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

export default getUnitsForProperty;
