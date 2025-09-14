"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { editPropertySchema } from "../schemas/edit-property";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { diffObjects } from "@/lib/diff";
import { prisma } from "@/lib/prisma";
import { purgeCache } from "@/services/caching/utils";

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

    const { id, defaultRent, ...restData } =
      parsedInput as typeof parsedInput & {
        defaultRent?: { id?: number; amount?: number };
      };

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
    const filteredUpdateData: Record<string, any> = Object.fromEntries(
      Object.entries(restData).filter(([_, value]) => value !== undefined)
    );

    // Process defaultRent if provided
    if (defaultRent) {
      if ("id" in defaultRent && defaultRent.id) {
        const existing = await prisma.rent.findUnique({
          where: { id: defaultRent.id },
        });
        if (existing) {
          filteredUpdateData["rentId"] = existing.id;
        }
      } else if ("amount" in defaultRent && defaultRent.amount) {
        const newRent = await prisma.rent.create({
          data: {
            amount: defaultRent.amount,
            validFrom: new Date(),
          },
        });
        filteredUpdateData["rentId"] = newRent.id;
      }
    }

    const property = await prisma.property.update({
      where: { id },
      data: filteredUpdateData,
    });

    const diffText = diffObjects(existingProperty, property) || "no changes";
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
      id: property.id, orgId:ctx.organization.organizationId
  
    });

    return {
      success: true,
      payload: property,
      message: "Property updated successfully",
      logged: true,
      pagination: false,
    };
  });
