"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import z from "zod";
import { enrollToCaching } from "@/services/caching/utils";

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
      const rents = await fetchUnitRentHistoryWithCaching({
        unitId,
        organizationId: ctx.organization.organizationId,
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
        action:
          "Failed to retrieve rent history for unit due to database error",
        status: "FAILED",
        entityType: "Rent",
        metadata: {
          unitId,
          error: error instanceof Error ? error.message : String(error),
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

async function fetchUnitRentHistoryWithCaching({
  unitId,
  organizationId,
}: {
  unitId: number;
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Rent",
    orgId: organizationId,
  });

  const rents = await prisma.rent.findMany({
    where: {
      unitId,
      unit: {
        property: { organizationId },
      },
    },
    orderBy: { validFrom: "desc" },
  });

  return rents;
}

export default getUnitRentHistory;
