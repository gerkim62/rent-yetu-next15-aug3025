"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { z } from "zod";

const schema = z.object({
  unitId: z.number(),
  extraChargeId: z.number(),
  amount: z.number().positive("Amount must be greater than 0"),
  startDate: z.coerce.date(),
});

export const assignChargeToUnit = actionClient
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
      // First, verify the unit belongs to the organization
      const unit = await prisma.unit.findFirst({
        where: {
          id: parsedInput.unitId,
          property: {
            organizationId: ctx.organization.organizationId,
          },
        },
        select: {
          id: true,
          name: true,
          property: {
            select: {
              name: true,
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

      // Verify the extra charge belongs to the organization
      const extraCharge = await prisma.extraCharge.findFirst({
        where: {
          id: parsedInput.extraChargeId,
          organizationId: ctx.organization.organizationId,
        },
        select: {
          id: true,
          name: true,
        },
      });

      if (!extraCharge) {
        return {
          success: false,
          message: "Extra charge not found",
          logged: false,
        } as const;
      }

      // Check if the charge is already assigned to this unit
      const existing = await prisma.unitExtraCharge.findUnique({
        where: {
          unitId_extraChargeId: {
            unitId: parsedInput.unitId,
            extraChargeId: parsedInput.extraChargeId,
          },
        },
      });

      if (existing) {
        return {
          success: false,
          message: `Charge "${extraCharge.name}" is already assigned to unit "${unit.name}"`,
          logged: false,
        } as const;
      }

      // Create the assignment
      const assignment = await prisma.unitExtraCharge.create({
        data: {
          unitId: parsedInput.unitId,
          extraChargeId: parsedInput.extraChargeId,
          priceHistory: {
            create: {
              amount: parsedInput.amount,
              effectiveSince: parsedInput.startDate,
            },
          },
        },
      });

      const actionDescription = `Assign Charge '${extraCharge.name}' to Unit '${unit.name}' — amount set to ${parsedInput.amount}, effective from ${parsedInput.startDate.toLocaleDateString()}`;

      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "UnitExtraCharge",
          entityId: String(assignment.id),
          metadata: {
            unitExtraChargeId: assignment.id,
            unitId: unit.id,
            unitName: unit.name,
            extraChargeId: extraCharge.id,
            chargeName: extraCharge.name,
            amount: parsedInput.amount,
            startDate: parsedInput.startDate.toISOString(),
          },
          organizationId: ctx.organization?.organizationId ?? null,
          userId: ctx.organization?.userId ?? null,
        });
      });

      // Invalidate caches
      // Unit data changed - immediate mode since caller (unit detail page) uses it
      purgeCache({
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: unit.id,
        mode: "immediate" as const,
      });
      // UnitExtraCharge was created - immediate mode since caller uses it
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
        message: `Charge "${extraCharge.name}" assigned to unit "${unit.name}"`,
        logged: true,
        pagination: false,
        payload: assignment,
      } as const;
    } catch (error) {
      console.error("Error assigning charge to unit:", error);
      return {
        success: false,
        message: "Failed to assign charge to unit",
        logged: false,
      } as const;
    }
  });
