"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { Prisma, Property } from "@prisma/client";
import { after } from "next/server";
import { addPropertySchema } from "../schemas/add-property";
import { purgeCache } from "@/services/caching/utils";

export const addProperty = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(addPropertySchema)
  .action(async ({ parsedInput, ctx }) => {

    

    if (!ctx.permitted) {
      after(async () => {
        await logActivity({
          action: "Tried to add property without permission",
          status: "UNAUTHORIZED",
          entityType: "Property",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: true,
      };
    }

    if (!ctx.organization) {
      after(async () => {
        await logActivity({
          action: "Tried to add property without organizationId",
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

  let property: Property;

  try {
   
    const {  ...propertyData } =
      parsedInput

    property = await prisma.property.create({
      data: {
        ...propertyData,
        organizationId: ctx.organization.organizationId,
      },
    });
  } catch (error) {
    // if unique constraint fails,
    const isUniqueConstraintsError =
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002";

    if (!isUniqueConstraintsError) {
      throw error;
    }

    after(async () => {
      await logActivity({
        action: `Tried to add property '${parsedInput.name}' with existing name at '${parsedInput.location}'`,
        status: "FAILED",
        entityType: "Property",
        metadata: parsedInput,
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    return {
      success: false,
      message: "Failed. Property with this name and location already exists",
      logged: true,
    };
  }

    const actionDescription = `Created property '${property.name}' (#${property.id}) at '${property.location}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Property",
        metadata: property,
        entityId: property.id.toString(),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Property",
        id: property.id,
        orgId: ctx.organization.organizationId,
      },
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
      },
    ]);

    return {
      success: true,
      payload: property,
      message: "Property added successfully",
      logged: true,
      pagination: false,
    };
  });
