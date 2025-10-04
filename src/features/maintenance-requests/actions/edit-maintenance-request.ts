"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import "server-only";
import { editMaintenanceRequestSchema } from "../schemas/edit-maintenance-request";
import { purgeCache } from "@/services/caching/utils";

export const editMaintenanceRequest = actionClient
  .inputSchema(editMaintenanceRequestSchema)
  .use(
    authorize({
      maintenance: ["manage"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to edit maintenance request without permission",
          status: "UNAUTHORIZED",
          entityType: "MaintenanceRequest",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to edit maintenance requests.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action:
            "Tried to edit maintenance request without active organization",
          status: "UNAUTHORIZED",
          entityType: "MaintenanceRequest",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to edit maintenance request.",
        logged: true,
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

      const updateData: {
        title?: string;
        description?: string;
        status?: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
        cost?: number | null;
        affectedProperties?: { set: { id: number }[] };
        affectedUnits?: { set: { id: number }[] };
      } = {};

      if (parsedInput.title !== undefined) {
        updateData.title = parsedInput.title;
      }

      if (parsedInput.description !== undefined) {
        updateData.description = parsedInput.description;
      }

      if (parsedInput.status !== undefined) {
        updateData.status = parsedInput.status;
      }

      if (parsedInput.cost !== undefined) {
        updateData.cost = parsedInput.cost ?? null;
      }

      if (parsedInput.affectedPropertyIds !== undefined) {
        updateData.affectedProperties = {
          set: parsedInput.affectedPropertyIds.map((id) => ({ id })),
        };
      }

      if (parsedInput.affectedUnitIds !== undefined) {
        updateData.affectedUnits = {
          set: parsedInput.affectedUnitIds.map((id) => ({ id })),
        };
      }

      const maintenanceRequest = await prisma.maintenanceRequest.update({
        where: {
          id: parsedInput.id,
        },
        data: updateData,
      });

      after(() => {
        logActivity({
          action: `Edited maintenance request (#${maintenanceRequest.id}) '${maintenanceRequest.title}'`,
          status: "SUCCEEDED",
          entityType: "MaintenanceRequest",
          entityId: maintenanceRequest.id.toString(),
          metadata: {
            changes: parsedInput,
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
        message: "Maintenance request updated successfully.",
        payload: maintenanceRequest,
        logged: true,
        pagination: false,
      };
    } catch (error) {
      console.error("Error editing maintenance request:", error);
      after(() => {
        logActivity({
          action: `Failed to edit maintenance request (#${parsedInput.id}) '${parsedInput.title || ""}' due to database error`,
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
        message: "Failed to edit maintenance request",
        logged: true,
      };
    }
  });
