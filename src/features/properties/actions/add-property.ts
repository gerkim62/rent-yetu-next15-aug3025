"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { addPropertySchema } from "../schemas/add-property";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";
import { Prisma, Property } from "@/prisma.gen/client";

export const addProperty = actionClient
  .use(
    authorize({
      property: ["write"],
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
      property = await prisma.property.create({
        data: {
          ...parsedInput,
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
          action: "Tried to add property with existing name",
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

    after(async () => {
      await logActivity({
        action: "Added property",
        status: "SUCCEEDED",
        entityType: "Property",
        metadata: property,
        entityId: property.id.toString(),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    return {
      success: true,
      payload: property,
      message: "Property added successfully",
      logged: true,
      pagination: false,
    };
  });
