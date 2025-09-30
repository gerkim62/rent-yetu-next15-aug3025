"use server"

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import z from "zod";

const Schema = z.object({
  unitId: z.number(),
});

export const getUnitRentHistory = actionClient
  .inputSchema(Schema)
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ parsedInput: { unitId }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      await logActivity({
        action: "Tried to access unit rent history without permission",
        status: "UNAUTHORIZED",
        entityType: "Rent",
        metadata: ctx,
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
      return {
        success: false as const,
        message: "You do not have permission to view rent history.",
        logged: true as const,
      };
    }

    try {
      const rents = await prisma.rent.findMany({
        where: {
          unitId,
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
        orderBy: { validFrom: "desc" },
      });

      return {
        success: true as const,
        message: "Rent history fetched successfully",
        logged: false as const,
        payload: rents,
        pagination: false as const,
      };
    } catch (error) {
      console.error("Error fetching rent history:", error);
      await logActivity({
        action: "Unable to retrieve rent history due to a system error",
        status: "FAILED",
        entityType: "Rent",
        metadata: {
          ...ctx,
          unitId,
          error: JSON.stringify(error),
        },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
      return {
        success: false as const,
        message: "Failed to fetch rent history",
        logged: true as const,
      };
    }
  });

export default getUnitRentHistory;
