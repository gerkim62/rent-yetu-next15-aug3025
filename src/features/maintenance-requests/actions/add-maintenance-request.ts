"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import "server-only";
import { addMaintenanceRequestSchema } from "../schemas/add-maintenance-request";
import { purgeCache } from "@/services/caching/utils";

export const addMaintenanceRequest = actionClient
  .inputSchema(addMaintenanceRequestSchema)
  .use(
    authorize({
      maintenance: ["manage"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to add maintenance request without permission",
          status: "UNAUTHORIZED",
          entityType: "MaintenanceRequest",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to add maintenance requests.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action:
            "Tried to add maintenance request without active organization",
          status: "UNAUTHORIZED",
          entityType: "MaintenanceRequest",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to add maintenance request.",
        logged: true,
      };
    }

    try {
      const maintenanceRequest = await prisma.maintenanceRequest.create({
        data: {
          organizationId: ctx.organization.organizationId,
          title: parsedInput.title,
          description: parsedInput.description,
          status: parsedInput.status || "PENDING",
          ...(parsedInput.cost !== undefined && { cost: parsedInput.cost }),
          affectedProperties: {
            connect: parsedInput.affectedPropertyIds.map((id) => ({ id })),
          },
          affectedUnits: {
            connect: parsedInput.affectedUnitIds.map((id) => ({ id })),
          },
        },
      });

      after(() => {
        logActivity({
          action: `Added maintenance request (#${maintenanceRequest.id}) '${parsedInput.title}' affecting ${parsedInput.affectedPropertyIds.length} properties and ${parsedInput.affectedUnitIds.length} units`,
          status: "SUCCEEDED",
          entityType: "MaintenanceRequest",
          entityId: maintenanceRequest.id.toString(),
          metadata: {
            title: parsedInput.title,
            status: parsedInput.status,
            affectedProperties: parsedInput.affectedPropertyIds.length,
            affectedUnits: parsedInput.affectedUnitIds.length,
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      purgeCache([
        {
          model: "MaintenanceRequest",
          orgId: ctx.organization.organizationId,
          id: maintenanceRequest.id,
        },
      ]);

      return {
        success: true,
        message: "Maintenance request added successfully.",
        payload: maintenanceRequest,
        logged: true,
        pagination: false,
      };
    } catch (error) {
      console.error("Error adding maintenance request:", error);
      after(() => {
        logActivity({
          action: `Failed to add maintenance request '${parsedInput.title}' due to database error`,
          status: "FAILED",
          entityType: "MaintenanceRequest",
          metadata: {
            ...ctx,
            error: error instanceof Error ? error.message : String(error),
            input: parsedInput,
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to add maintenance request",
        logged: true,
      };
    }
  });
