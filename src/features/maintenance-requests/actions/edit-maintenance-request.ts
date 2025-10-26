"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import "server-only";
import { editMaintenanceRequestSchema } from "../schemas/edit-maintenance-request";
import { purgeCache } from "@/services/caching/utils";
import { diffObjects } from "@/lib/diff";

export const editMaintenanceRequest = actionClient
  .inputSchema(editMaintenanceRequestSchema)
  .use(
    authorize({
      maintenance: ["manage"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You do not have permission to edit maintenance requests.",
        logged: false,
      };
    }

    if (!ctx.organization?.organizationId) {
      return {
        success: false,
        message: "No organization found. Unable to edit maintenance request.",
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

      const before = {
        title: existing.title,
        description: existing.description,
        status: existing.status,
        cost: existing.cost,
      };
      const afterData = {
        title: maintenanceRequest.title,
        description: maintenanceRequest.description,
        status: maintenanceRequest.status,
        cost: maintenanceRequest.cost,
      };
      const diffText = diffObjects(before, afterData) || "no changes";
      const actionDescription = `Edited maintenance request (#${maintenanceRequest.id}) '${maintenanceRequest.title}' changes => ${diffText}`;

      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "MaintenanceRequest",
          entityId: maintenanceRequest.id.toString(),
          metadata: {
            before,
            after: afterData,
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
          mode: "immediate" as const,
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
      return {
        success: false,
        message: "Failed to edit maintenance request",
        logged: false,
      };
    }
  });
