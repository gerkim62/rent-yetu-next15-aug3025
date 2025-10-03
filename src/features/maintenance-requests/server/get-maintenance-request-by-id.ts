import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";
import "server-only";

const getMaintenanceRequestByIdSchema = z.object({
  id: z.number(),
});

export const getMaintenanceRequestById = actionClient
  .inputSchema(getMaintenanceRequestByIdSchema)
  .use(
    authorize({
      maintenance: ["read"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You do not have permission to view this maintenance request.",
        logged: false,
      };
    }

    if (!ctx.organization?.organizationId) {
      return {
        success: false,
        message: "No organization found.",
        logged: false,
      };
    }

    try {
      const maintenanceRequest = await fetchMaintenanceRequestByIdWithCaching({
        id: parsedInput.id,
        organizationId: ctx.organization.organizationId,
      });

      if (!maintenanceRequest) {
        return {
          success: false,
          message: "Maintenance request not found.",
          logged: false,
        };
      }

      return {
        success: true,
        message: "Maintenance request fetched successfully.",
        payload: { maintenanceRequest },
        logged: false,
        pagination: false,
      };
    } catch (error) {
      console.error("Error fetching maintenance request:", error);
      return {
        success: false,
        message: "Failed to fetch maintenance request",
        logged: false,
      };
    }
  });

async function fetchMaintenanceRequestByIdWithCaching({
  id,
  organizationId,
}: {
  id: number;
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "MaintenanceRequest",
    orgId: organizationId,
    id,
  });

  return prisma.maintenanceRequest.findFirst({
    where: {
      id,
      organizationId,
    },
    include: {
      affectedProperties: {
        select: {
          id: true,
          name: true,
          location: true,
        },
      },
      affectedUnits: {
        select: {
          id: true,
          name: true,
          property: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}
