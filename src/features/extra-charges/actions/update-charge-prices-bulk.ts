"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { z } from "zod";

const schema = z.object({
  updates: z
    .array(
      z.object({
        unitExtraChargeId: z.number().int().positive(),
        newAmount: z.number().positive("Amount must be greater than 0"),
      })
    )
    .min(1, "At least one unit must be selected"),
  effectiveDate: z.date(),
});

export const updateChargesPriceBulk = actionClient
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
      // Fetch all unit extra charges with current prices
      const unitExtraCharges = await prisma.unitExtraCharge.findMany({
        where: {
          id: {
            in: parsedInput.updates.map((u) => u.unitExtraChargeId),
          },
          unit: {
            property: {
              organizationId: ctx.organization.organizationId,
            },
          },
        },
        include: {
          unit: {
            select: {
              id: true,
              name: true,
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

      if (unitExtraCharges.length === 0) {
        return {
          success: false,
          message: "No valid charge assignments found",
          logged: false,
        } as const;
      }

      // Build update map
      const updateMap = new Map(
        parsedInput.updates.map((u) => [u.unitExtraChargeId, u.newAmount])
      );

      // Track changes for logging
      const changes: Array<{
        unitName: string;
        chargeName: string;
        oldAmount: number;
        newAmount: number;
      }> = [];

      // Update in transaction
      await prisma.$transaction(async (tx) => {
        // Prepare all updates as promises
        const updates = [];

        for (const uc of unitExtraCharges) {
          const newAmount = updateMap.get(uc.id);
          if (!newAmount) continue;

          const currentPrice = uc.priceHistory[0];
          const oldAmount = currentPrice?.amount ?? 0;

          // Skip if no change
          if (oldAmount === newAmount) continue;

          // Set effectiveUntil on current price if it exists
          if (currentPrice) {
            updates.push(
              tx.unitExtraChargePrice.update({
                where: {
                  id: currentPrice.id,
                },
                data: {
                  effectiveUntil: parsedInput.effectiveDate,
                },
              })
            );
          }

          // Create new price record
          updates.push(
            tx.unitExtraChargePrice.create({
              data: {
                unitExtraChargeId: uc.id,
                amount: newAmount,
                effectiveSince: parsedInput.effectiveDate,
                effectiveUntil: null,
              },
            })
          );

          changes.push({
            unitName: uc.unit.name,
            chargeName: uc.extraCharge.name,
            oldAmount,
            newAmount,
          });
        }

        // Execute all updates in parallel
        await Promise.all(updates);
      });

      if (changes.length === 0) {
        return {
          success: false,
          message: "No price changes were made",
          logged: false,
        } as const;
      }

      // Build action description
      const chargeName = unitExtraCharges[0]?.extraCharge.name ?? "Unknown";
      const changesDesc = changes
        .map(
          (c) => `${c.unitName}: ${c.oldAmount} → ${c.newAmount} Ksh`
        )
        .join(", ");
      const actionDescription = `Bulk Update Prices for Charge '${chargeName}' — updated ${changes.length} unit(s): ${changesDesc}`;

      after(async () => {
        await logActivity({
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
          action: actionDescription,
          status: "SUCCEEDED",
          metadata: {
            chargeId: unitExtraCharges[0]?.extraCharge.id ?? null,
            chargeName,
            updatesCount: changes.length,
            effectiveDate: parsedInput.effectiveDate.toISOString(),
            changes,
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
        message: `Successfully updated prices for ${changes.length} unit(s)`,
        logged: true,
        pagination: false,
        payload: null,
      } as const;
    } catch (error) {
      console.error("Error bulk updating charge prices:", error);
      return {
        success: false,
        message: "Failed to update charge prices",
        logged: false,
      } as const;
    }
  });
