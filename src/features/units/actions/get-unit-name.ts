"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";

const getUnitNameSchema = z.object({
  id: z.number().int().positive(),
});

export const getUnitName = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(getUnitNameSchema)
  .action(async ({ parsedInput, ctx }) => {
    try {
      const unit = await prisma.unit.findFirst({
        where: {
          id: parsedInput.id,
          property: {
            organizationId: ctx.organization.organizationId,
          },
        },
        select: {
          name: true,
        },
      });

      if (!unit) {
        return {
          success: false,
          message: "Unit not found",
          logged: false,
        };
      }

      return {
        success: true,
        message: "Unit name fetched successfully.",
        payload: unit.name,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching unit name:", error);
      return {
        success: false,
        message: "Failed to fetch unit name",
        logged: false,
      };
    }
  });
