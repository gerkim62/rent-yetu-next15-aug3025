"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { editPropertySchema } from "../schemas/edit-property";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";

export const editProperty = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(editPropertySchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted) {
      after(async () => {
        await logActivity({
          action: "Tried to edit property without permission",
          status: "UNAUTHORIZED",
          entityType: "Property",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        logged: true,
        message: "You are not authorized to perform this action",
      };
    }

    if (!ctx.organization) {
      after(async () => {
        await logActivity({
          action: "Tried to edit property without organizationId",
          status: "FAILED",
          entityType: "Property",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "Organization not found",
        logged: true,
      };
    }

    const { id, ...updateData } = parsedInput;

    // Check if property exists and belongs to the organization
    const existingProperty = await prisma.property.findFirst({
      where: {
        id,
        organizationId: ctx.organization.organizationId,
      },
    });

    if (!existingProperty) {
      after(async () => {
        await logActivity({
          action: "Tried to edit non-existent or unauthorized property",
          status: "FAILED",
          entityType: "Property",
          metadata: parsedInput,
          entityId: id.toString(),
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "Property not found or you don't have permission to edit it",
        logged: true,
      };
    }

    // Only update fields that are provided (not undefined)
    const filteredUpdateData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== undefined)
    );

    const property = await prisma.property.update({
      where: {
        id,
      },
      data: filteredUpdateData,
    });

    after(async () => {
      await logActivity({
        action: "Edited property",
        status: "SUCCEEDED",
        entityType: "Property",
        metadata: {
          before: existingProperty,
          after: property,
          changes: filteredUpdateData,
        },
        entityId: property.id.toString(),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    return {
      success: true,
      payload: property,
      message: "Property updated successfully",
      logged: true,
      pagination: false,
    };
  });
