"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import "server-only";
import { deleteMaintenanceRequestSchema } from "../schemas/delete-maintenance-request";
import { purgeCache } from "@/services/caching/utils";

export const deleteMaintenanceRequest = actionClient
  .inputSchema(deleteMaintenanceRequestSchema)
  .use(
    authorize({
      maintenance: ["manage"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You do not have permission to delete maintenance requests.",
        logged: false,
      };
    }

    if (!ctx.organization?.organizationId) {
      return {
        success: false,
        message: "No organization found. Unable to delete maintenance request.",
        logged: false,
      };
    }

    try {
      const existing = await prisma.maintenanceRequest.findFirst({
        where: {
          id: parsedInput.id,
          organizationId: ctx.organization.organizationId,
        },
      });

      if (!existing) {
        return {
          success: false,
          message: "Maintenance request not found.",
          logged: false,
        };
      }

      await prisma.maintenanceRequest.delete({
        where: {
          id: parsedInput.id,
        },
      });

      after(async () => {
        await logActivity({
          action: `Deleted maintenance request (#${existing.id}) '${existing.title}'`,
          status: "SUCCEEDED",
          entityType: "MaintenanceRequest",
          entityId: existing.id.toString(),
          metadata: {
            title: existing.title,
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      purgeCache([
        {
          model: "MaintenanceRequest",
          orgId: ctx.organization.organizationId,
          id: existing.id,
          mode: "immediate" as const,
        },
      ]);

      return {
        success: true,
        message: "Maintenance request deleted successfully.",
        logged: true,
        pagination: false,
        payload: { id: existing.id },
      };
    } catch (error) {
      console.error("Error deleting maintenance request:", error);
      return {
        success: false,
        message: "Failed to delete maintenance request",
        logged: false,
      };
    }
  });
