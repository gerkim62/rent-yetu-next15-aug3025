"use server";

import { z } from "zod";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";

const schema = z.object({
  unitExtraChargeId: z.number().int().positive(),
  activeUntil: z.coerce.date().nullable(),
});

export const setChargeActiveUntil = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(schema)
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    try {
      // Get the unit extra charge with related data
      const unitExtraCharge = await prisma.unitExtraCharge.findUnique({
        where: { id: parsedInput.unitExtraChargeId },
        include: {
          unit: {
            include: {
              property: {
                select: {
                  organizationId: true,
                },
              },
            },
          },
          extraCharge: {
            select: {
              name: true,
            },
          },
        },
      });

      if (!unitExtraCharge) {
        return {
          success: false,
          message: "Charge assignment not found",
          logged: false,
        } as const;
      }

      // Verify workspace
      if (
        unitExtraCharge.unit.property.organizationId !==
        ctx.organization.organizationId
      ) {
        return {
          success: false,
          message: "Unauthorized",
          logged: false,
        } as const;
      }

      // Update the activeUntil date
      await prisma.unitExtraCharge.update({
        where: { id: parsedInput.unitExtraChargeId },
        data: { activeUntil: parsedInput.activeUntil },
      });

      const statusMessage = parsedInput.activeUntil
        ? `set to expire on ${parsedInput.activeUntil.toLocaleDateString()}`
        : "set as active indefinitely";

      after(async () => {
        purgeCache({
          model: "UnitExtraCharge",
          orgId: ctx.organization.organizationId,
          mode: "immediate",
        });

        await logActivity({
            status:"SUCCEEDED",
          action: `Update ExtraCharge '${unitExtraCharge.extraCharge.name}' for unit '${unitExtraCharge.unit.name}' — ${statusMessage}`,
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
          metadata: {
            unitExtraChargeId: parsedInput.unitExtraChargeId,
            unitId: unitExtraCharge.unitId,
            extraChargeId: unitExtraCharge.extraChargeId,
            chargeName: unitExtraCharge.extraCharge.name,
            unitName: unitExtraCharge.unit.name,
            activeUntil: parsedInput.activeUntil?.toISOString() ?? null,
          },
        });
      });

      return {
        success: true,
        message: `Updated charge "${unitExtraCharge.extraCharge.name}" for unit "${unitExtraCharge.unit.name}" — ${statusMessage}`,
        payload: {},
        pagination: false,
        logged: true,
      } as const;
    } catch (error) {
      console.error("Error updating charge active status:", error);
      return {
        success: false,
        message: "Failed to update charge status",
        logged: false,
      } as const;
    }
  });
