"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";

const getExtraChargeNameSchema = z.object({
  id: z.number().int().positive(),
});

export const getExtraChargeName = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(getExtraChargeNameSchema)
  .action(async ({ parsedInput, ctx }) => {
    try {
      const extraCharge = await prisma.extraCharge.findUnique({
        where: {
          id: parsedInput.id,
          organizationId: ctx.organization.organizationId,
        },
        select: {
          name: true,
        },
      });

      if (!extraCharge) {
        return {
          success: false,
          message: "Extra charge not found",
          logged: false,
        };
      }

      return {
        success: true,
        message: "Extra charge name fetched successfully.",
        payload: extraCharge.name,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching extra charge name:", error);
      return {
        success: false,
        message: "Failed to fetch extra charge name",
        logged: false,
      };
    }
  });
