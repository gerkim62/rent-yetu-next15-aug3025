"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";

const getPropertyNameSchema = z.object({
  id: z.number().int().positive(),
});

export const getPropertyName = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(getPropertyNameSchema)
  .action(async ({ parsedInput, ctx }) => {
    try {
      const property = await prisma.property.findUnique({
        where: {
          id: parsedInput.id,
          organizationId: ctx.organization.organizationId,
        },
        select: {
          name: true,
        },
      });

      if (!property) {
        return {
          success: false,
          message: "Property not found",
          logged: false,
        };
      }

      return {
        success: true,
        message: "Property name fetched successfully.",
        payload: property.name,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching property name:", error);
      return {
        success: false,
        message: "Failed to fetch property name",
        logged: false,
      };
    }
  });