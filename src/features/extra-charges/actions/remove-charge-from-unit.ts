"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { z } from "zod";

const schema = z.object({
  unitExtraChargeId: z.number(),
});

export const removeChargeFromUnit = actionClient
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
      // First, get the assignment details for logging
      const assignment = await prisma.unitExtraCharge.findUnique({
        where: {
          id: parsedInput.unitExtraChargeId,
        },
        select: {
          id: true,
          unit: {
            select: {
              id: true,
              name: true,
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
          payments: {
            select: {
              id: true,
            },
          },
        },
      });

      if (!assignment) {
        return {
          success: false,
          message: "Charge assignment not found",
          logged: false,
        } as const;
      }

      // Check authorization
      if (
        assignment.unit.property.organizationId !==
        ctx.organization.organizationId
      ) {
        return {
          success: false,
          message: "Unauthorized",
          logged: false,
        } as const;
      }

      // Check if there are payments
      if (assignment.payments.length > 0) {
        return {
          success: false,
          message: `Cannot remove charge "${assignment.extraCharge.name}" from unit "${assignment.unit.name}" because it has ${assignment.payments.length} payment(s). Please delete payments first.`,
          logged: false,
        } as const;
      }

      // Delete the assignment
      await prisma.unitExtraCharge.delete({
        where: {
          id: parsedInput.unitExtraChargeId,
        },
      });

      const actionDescription = `Remove Charge '${assignment.extraCharge.name}' from Unit '${assignment.unit.name}' — charge assignment successfully removed`;

      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "UnitExtraCharge",
          entityId: String(assignment.id),
          metadata: {
            unitExtraChargeId: assignment.id,
            unitId: assignment.unit.id,
            unitName: assignment.unit.name,
            chargeName: assignment.extraCharge.name,
          },
          organizationId: ctx.organization?.organizationId ?? null,
          userId: ctx.organization?.userId ?? null,
        });
      });

      // Invalidate caches
      // Unit data changed - immediate mode since caller (unit detail or by-charge page) uses it
      purgeCache({
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: assignment.unit.id,
        mode: "immediate" as const,
      });
      // UnitExtraCharge was deleted - immediate mode since caller uses it
      purgeCache({
        model: "UnitExtraCharge",
        orgId: ctx.organization.organizationId,
        mode: "immediate" as const,
      });
      // ExtraCharge count changed - swr mode since caller doesn't use it
      purgeCache({
        model: "ExtraCharge",
        orgId: ctx.organization.organizationId,
        mode: "swr" as const,
      });

      return {
        success: true,
        message: `Charge "${assignment.extraCharge.name}" removed from unit "${assignment.unit.name}"`,
        logged: true,
        pagination: false,
        payload: assignment,
      } as const;
    } catch (error) {
      console.error("Error removing charge from unit:", error);
      return {
        success: false,
        message: "Failed to remove charge from unit",
        logged: false,
      } as const;
    }
  });
