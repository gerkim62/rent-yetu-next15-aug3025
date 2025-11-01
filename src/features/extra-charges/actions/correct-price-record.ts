"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";

const correctPriceRecordSchema = z.object({
  priceRecordId: z.string().min(1, { message: "Price record ID is required" }),
  amount: z
    .number({ message: "Amount is required" })
    .positive({ message: "Amount must be positive" }),
});

export const correctPriceRecord = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(correctPriceRecordSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { priceRecordId, amount } = parsedInput;

    // Fetch the price record to update
    const existingPrice = await prisma.unitExtraChargePrice.findUnique({
      where: { id: Number(priceRecordId) },
      include: {
        unitExtraCharge: {
          include: {
            unit: {
              include: {
                property: true,
              },
            },
            extraCharge: true,
          },
        },
      },
    });

    if (!existingPrice) {
      return {
        success: false,
        message: "Price record not found",
        logged: false,
      } as const;
    }

    // Verify organization access
    if (
      existingPrice.unitExtraCharge.unit.property.organizationId !==
      ctx.organization.organizationId
    ) {
      return {
        success: false,
        message: "Unauthorized: Price record not in your organization",
        logged: false,
      } as const;
    }

    // Check if amount actually changed
    if (existingPrice.amount === amount) {
      return {
        success: false,
        message: "No changes detected - amount is the same",
        logged: false,
      } as const;
    }

    // Update only the amount, leave dates unchanged
    const updatedPrice = await prisma.unitExtraChargePrice.update({
      where: { id: Number(priceRecordId) },
      data: {
        amount,
      },
    });

    // Log the correction activity
    const chargeName = existingPrice.unitExtraCharge.extraCharge.name;
    const unitName = existingPrice.unitExtraCharge.unit.name;
    const changeText = `amount: Ksh ${existingPrice.amount} → Ksh ${amount}`;

    after(async () => {
      await logActivity({
        action: `Correct Extra Charge Price '${chargeName}' for Unit '${unitName}' — ${changeText}`,
        status: "SUCCEEDED",
        entityType: "UnitExtraChargePrice",
        entityId: String(updatedPrice.id),
        metadata: {
          priceRecordId: updatedPrice.id,
          unitExtraChargeId: existingPrice.unitExtraChargeId,
          extraChargeId: existingPrice.unitExtraCharge.extraChargeId,
          unitId: existingPrice.unitExtraCharge.unitId,
          oldAmount: existingPrice.amount,
          newAmount: amount,
          change: changeText,
        },
        organizationId: ctx.organization.organizationId,
        userId: ctx.organization.userId,
      });
    });

    // Purge cache - use immediate mode since this affects historical records
    purgeCache([
      {
        model: "UnitExtraCharge",
        orgId: ctx.organization.organizationId,
        id: existingPrice.unitExtraChargeId,
        mode: "immediate" as const,
      },
    ]);

    return {
      success: true,
      message: "Price amount corrected successfully",
      payload: updatedPrice,
      logged: true,
      pagination: false,
    } as const;
  });
