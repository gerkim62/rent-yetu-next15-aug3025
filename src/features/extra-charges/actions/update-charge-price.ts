"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { z } from "zod";

const schema = z.object({
  unitExtraChargeId: z.number().int().positive(),
  newAmount: z.number().positive("Amount must be greater than 0"),
  effectiveDate: z.date(),
});

export const updateChargePrice = actionClient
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
      // Fetch the unit extra charge with current price
      const unitExtraCharge = await prisma.unitExtraCharge.findUnique({
        where: {
          id: parsedInput.unitExtraChargeId,
        },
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
              id: true,
              name: true,
            },
          },
          priceHistory: {
            where: {
              effectiveUntil: null,
            },
            orderBy: {
              effectiveSince: "desc",
            },
            take: 1,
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

      // Verify organization ownership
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

      const currentPrice = unitExtraCharge.priceHistory[0];
      const oldAmount = currentPrice?.amount ?? 0;

      // If amount hasn't changed, no need to update
      if (oldAmount === parsedInput.newAmount) {
        return {
          success: false,
          message: "New amount is the same as current amount",
          logged: false,
        } as const;
      }

      // Update in transaction
      await prisma.$transaction(async (tx) => {
        // Set effectiveUntil on current price if it exists
        if (currentPrice) {
          await tx.unitExtraChargePrice.update({
            where: {
              id: currentPrice.id,
            },
            data: {
              effectiveUntil: parsedInput.effectiveDate,
            },
          });
        }

        // Create new price record
        await tx.unitExtraChargePrice.create({
          data: {
            unitExtraChargeId: parsedInput.unitExtraChargeId,
            amount: parsedInput.newAmount,
            effectiveSince: parsedInput.effectiveDate,
            effectiveUntil: null,
          },
        });
      });

      // Log the action
      const actionDescription = `Update Charge Price for '${unitExtraCharge.extraCharge.name}' on Unit '${unitExtraCharge.unit.name}' — price changed from ${oldAmount} to ${parsedInput.newAmount} Ksh, effective from ${parsedInput.effectiveDate.toLocaleDateString()}`;

      after(async () => {
        await logActivity({
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
          action: actionDescription,
          status: "SUCCEEDED",
          metadata: {
            unitExtraChargeId: parsedInput.unitExtraChargeId,
            unitId: unitExtraCharge.unit.id,
            unitName: unitExtraCharge.unit.name,
            extraChargeId: unitExtraCharge.extraCharge.id,
            chargeName: unitExtraCharge.extraCharge.name,
            oldAmount,
            newAmount: parsedInput.newAmount,
            effectiveDate: parsedInput.effectiveDate.toISOString(),
          },
        });

        // Purge cache - immediate mode since caller page uses this data
        await purgeCache({
          model: "UnitExtraCharge",
          orgId: ctx.organization.organizationId,
          mode: "immediate",
        });
      });

      return {
        success: true,
        message: `Price updated from ${oldAmount} to ${parsedInput.newAmount} Ksh`,
        logged: true,
        pagination: false,
        payload: null,
      } as const;
    } catch (error) {
      console.error("Error updating charge price:", error);
      return {
        success: false,
        message: "Failed to update charge price",
        logged: false,
      } as const;
    }
  });
