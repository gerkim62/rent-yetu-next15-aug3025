"use server";

import { z } from "zod";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";

const schema = z.object({
  unitId: z.number().int().positive(),
  endDate: z.date(),
});

export const endUnitCharges = actionClient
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
      // Get the unit and verify ownership
      const unit = await prisma.unit.findUnique({
        where: { id: parsedInput.unitId },
        include: {
          property: {
            select: {
              organizationId: true,
            },
          },
          extraCharges: {
            where: {
              OR: [{ activeUntil: null }, { activeUntil: { gt: new Date() } }],
            },
            include: {
              extraCharge: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });

      if (!unit) {
        return {
          success: false,
          message: "Unit not found",
          logged: false,
        } as const;
      }

      // Verify workspace
      if (unit.property.organizationId !== ctx.organization.organizationId) {
        return {
          success: false,
          message: "Unauthorized",
          logged: false,
        } as const;
      }

      // Check if there are active charges
      if (unit.extraCharges.length === 0) {
        return {
          success: false,
          message: "No active charges found for this unit",
          logged: false,
        } as const;
      }

      // Update all active charges
      await prisma.unitExtraCharge.updateMany({
        where: {
          unitId: parsedInput.unitId,
          OR: [{ activeUntil: null }, { activeUntil: { gt: new Date() } }],
        },
        data: {
          activeUntil: parsedInput.endDate,
        },
      });

      const chargeNames = unit.extraCharges
        .map((c) => `'${c.extraCharge.name}'`)
        .join(", ");

      after(async () => {
        purgeCache({
          model: "UnitExtraCharge",
          orgId: ctx.organization.organizationId,
          mode: "immediate",
        });

        await logActivity({
          status: "SUCCEEDED",
          action: `End ${unit.extraCharges.length} active ${unit.extraCharges.length === 1 ? "charge" : "charges"} for Unit '${unit.name}' — ${chargeNames}, end date set to ${parsedInput.endDate.toLocaleDateString()}`,
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
          metadata: {
            unitId: parsedInput.unitId,
            unitName: unit.name,
            chargesEnded: unit.extraCharges.length,
            endDate: parsedInput.endDate.toISOString(),
            charges: unit.extraCharges.map((c) => ({
              unitExtraChargeId: c.id,
              chargeName: c.extraCharge.name,
            })),
          },
        });
      });

      return {
        success: true,
        message: `Successfully ended ${unit.extraCharges.length} ${unit.extraCharges.length === 1 ? "charge" : "charges"} for unit "${unit.name}"`,
        payload: {},
        pagination: false,
        logged: true,
      } as const;
    } catch (error) {
      console.error("Error ending unit charges:", error);
      return {
        success: false,
        message: "Failed to end charges",
        logged: false,
      } as const;
    }
  });
