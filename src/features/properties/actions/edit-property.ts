"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { editPropertySchema } from "../schemas/edit-property";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { diffObjects } from "@/lib/diff";
import { prisma } from "@/lib/prisma";
import { purgeCache } from "@/services/caching/utils";

export const editProperty = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(editPropertySchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        logged: false,
        message: "You are not authorized to perform this action",
      };
    }

    if (!ctx.organization) {
      return {
        success: false,
        message: "Organization not found",
        logged: false,
      };
    }

    const { id, ...restData } = parsedInput;
    // Check if property exists and belongs to the organization
    const existingProperty = await prisma.property.findFirst({
      where: {
        id,
        organizationId: ctx.organization.organizationId,
      },
    });

    if (!existingProperty) {
      return {
        success: false,
        message: "Property not found or you don't have permission to edit it",
        logged: false,
      };
    }

    // Only update fields that are provided (not undefined)
    const filteredUpdateData: {
      [K in keyof typeof restData]: NonNullable<(typeof restData)[K]>;
    } = Object.fromEntries(
      Object.entries(restData).filter(
        ([, value]) => value !== undefined && value !== null
      )
    );

    const property = await prisma.property.update({
      where: { id },
      data: filteredUpdateData,
    });

    const flatBefore = {
      name: existingProperty.name,
      location: existingProperty.location,
    };
    const flatAfter = {
      name: property.name,
      location: property.location,
    };
    const diffText = diffObjects(flatBefore, flatAfter) || "no changes";
    const actionDescription = `Edited property '${property.name}' (#${property.id}) changes => ${diffText}`;
    after(async () => {
      await logActivity({
        action: actionDescription,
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

    purgeCache({
      model: "Property",
      id: property.id,
      orgId: ctx.organization.organizationId,
      mode: "immediate" as const,
    });

    return {
      success: true,
      payload: property,
      message: "Property updated successfully",
      logged: true,
      pagination: false,
    };
  });
