"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { z } from "zod";

const schema = z.object({
  unitId: z.number().int().positive(),
  charges: z
    .array(
      z.object({
        unitExtraChargeId: z.number().int().positive(),
        newAmount: z.number().positive("Amount must be greater than 0"),
      })
    )
    .min(1, "At least one charge must be updated"),
  effectiveDate: z.date(),
});

export const updateUnitChargesPrices = actionClient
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
      // Fetch the unit and verify ownership
      const unit = await prisma.unit.findUnique({
        where: {
          id: parsedInput.unitId,
        },
        include: {
          property: {
            select: {
              organizationId: true,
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

      if (unit.property.organizationId !== ctx.organization.organizationId) {
        return {
          success: false,
          message: "Unauthorized",
          logged: false,
        } as const;
      }

      // Fetch all unit extra charges to update with their current prices
      const unitExtraCharges = await prisma.unitExtraCharge.findMany({
        where: {
          id: {
            in: parsedInput.charges.map((c) => c.unitExtraChargeId),
          },
          unitId: parsedInput.unitId,
        },
        include: {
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

      if (unitExtraCharges.length !== parsedInput.charges.length) {
        return {
          success: false,
          message: "Some charges not found or don't belong to this unit",
          logged: false,
        } as const;
      }

      // Filter out charges where price hasn't changed
      const chargesToUpdate = parsedInput.charges.filter((inputCharge) => {
        const existingCharge = unitExtraCharges.find(
          (ec) => ec.id === inputCharge.unitExtraChargeId
        );
        const currentAmount = existingCharge?.priceHistory[0]?.amount ?? 0;
        return currentAmount !== inputCharge.newAmount;
      });

      if (chargesToUpdate.length === 0) {
        return {
          success: false,
          message: "No price changes detected",
          logged: false,
        } as const;
      }

      // Helper function to create price update promises for a single charge
      const createPriceUpdatePromises = (
        chargeUpdate: { unitExtraChargeId: number; newAmount: number },
        tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]
      ) => {
        const existingCharge = unitExtraCharges.find(
          (ec) => ec.id === chargeUpdate.unitExtraChargeId
        );
        const currentPrice = existingCharge?.priceHistory[0];

        const promises = [];

        // Set effectiveUntil on current price if it exists
        if (currentPrice) {
          promises.push(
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
        promises.push(
          tx.unitExtraChargePrice.create({
            data: {
              unitExtraChargeId: chargeUpdate.unitExtraChargeId,
              amount: chargeUpdate.newAmount,
              effectiveSince: parsedInput.effectiveDate,
              effectiveUntil: null,
            },
          })
        );

        return promises;
      };

      // Update prices in transaction
      await prisma.$transaction(async (tx) => {
        // Prepare all updates to run in parallel
        const priceUpdatePromises = chargesToUpdate.flatMap((chargeUpdate) =>
          createPriceUpdatePromises(chargeUpdate, tx)
        );

        // Execute all updates in parallel
        await Promise.all(priceUpdatePromises);
      });

      // Log the action
      const chargeNames = chargesToUpdate
        .map((cu) => {
          const charge = unitExtraCharges.find(
            (ec) => ec.id === cu.unitExtraChargeId
          );
          const oldAmount = charge?.priceHistory[0]?.amount ?? 0;
          return `'${charge?.extraCharge.name}' (${oldAmount} → ${cu.newAmount} Ksh)`;
        })
        .join(", ");

      const actionDescription = `Update Prices for ${chargesToUpdate.length} ${chargesToUpdate.length === 1 ? "charge" : "charges"} on Unit '${unit.name}' — ${chargeNames}, effective from ${parsedInput.effectiveDate.toLocaleDateString()}`;

      // Prepare update details for logging
      const updateDetails = chargesToUpdate.map((cu) => {
        const charge = unitExtraCharges.find(
          (ec) => ec.id === cu.unitExtraChargeId
        );
        return {
          unitExtraChargeId: cu.unitExtraChargeId,
          chargeName: charge?.extraCharge.name,
          oldAmount: charge?.priceHistory[0]?.amount ?? 0,
          newAmount: cu.newAmount,
        };
      });

      after(async () => {
        await logActivity({
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
          action: actionDescription,
          status: "SUCCEEDED",
          metadata: {
            unitId: parsedInput.unitId,
            unitName: unit.name,
            chargesUpdated: chargesToUpdate.length,
            effectiveDate: parsedInput.effectiveDate.toISOString(),
            updates: updateDetails,
          },
        });

        // Purge cache - immediate mode since caller page uses this data
         purgeCache({
          model: "UnitExtraCharge",
          orgId: ctx.organization.organizationId,
          mode: "immediate",
        });
      });

      return {
        success: true,
        message: `Successfully updated ${chargesToUpdate.length} ${chargesToUpdate.length === 1 ? "charge" : "charges"}`,
        logged: true,
        pagination: false,
        payload: null,
      } as const;
    } catch (error) {
      console.error("Error updating unit charges prices:", error);
      return {
        success: false,
        message: "Failed to update charges prices",
        logged: false,
      } as const;
    }
  });
