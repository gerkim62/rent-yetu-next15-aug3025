"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { PaymentMethod, PaymentType } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

const recordPaymentSchema = z.object({
  unitExtraChargeId: z.number().int().positive(),
  amount: z.number().positive("Amount must be greater than 0"),
  paidAt: z.coerce.date().optional(),
  method: z.nativeEnum(PaymentMethod),
  description: z.string().optional(),
  reference: z.string().optional(),
  type: z.nativeEnum(PaymentType),
});

export type RecordExtraChargePaymentInput = z.infer<typeof recordPaymentSchema>;

export const recordExtraChargePayment = actionClient
  .use(
    authorize({
      payment: ["manage"],
    })
  )
  .inputSchema(recordPaymentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Get the unit extra charge with unit info
    const unitExtraCharge = await prisma.unitExtraCharge.findFirst({
      where: {
        id: parsedInput.unitExtraChargeId,
        unit: {
          property: {
            organizationId: ctx.organization.organizationId,
          },
        },
      },
      select: {
        id: true,
        unitId: true,
        extraCharge: {
          select: {
            id: true,
            name: true,
          },
        },
        unit: {
          select: {
            id: true,
            name: true,
            property: {
              select: {
                id: true,
                name: true,
                organizationId: true,
              },
            },
          },
        },
      },
    });

    if (!unitExtraCharge) {
      return {
        success: false,
        message: "Charge assignment not found in your organization",
        logged: false,
      } as const;
    }

    // Find the current active tenancy for this unit
    const currentTenancy = await prisma.tenancy.findFirst({
      where: {
        unitId: unitExtraCharge.unitId,
        ...getActiveTenancyWhereClause(),
      },
      select: {
        id: true,
        tenant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });

    if (!currentTenancy) {
      return {
        success: false,
        message: `No active tenant found in unit "${unitExtraCharge.unit.name}". Cannot record payment.`,
        logged: false,
      } as const;
    }

    // Create the payment
    const payment = await prisma.extraChargePayment.create({
      data: {
        amount: parsedInput.amount,
        paidAt: parsedInput.paidAt ?? new Date(),
        method: parsedInput.method,
        description: parsedInput.description,
        reference: parsedInput.reference,
        type: parsedInput.type,
        tenancyId: currentTenancy.id,
        unitExtraChargeId: parsedInput.unitExtraChargeId,
      },
    });

    const actionDescription = `Record ExtraChargePayment '${unitExtraCharge.extraCharge.name}' (#${payment.id}) — amount ${parsedInput.amount} for tenant '${currentTenancy.tenant.name}' in unit '${unitExtraCharge.unit.name}' at property '${unitExtraCharge.unit.property.name}'`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "ExtraChargePayment",
        metadata: {
          paymentId: payment.id,
          unitExtraChargeId: unitExtraCharge.id,
          chargeName: unitExtraCharge.extraCharge.name,
          tenantId: currentTenancy.tenant.id,
          tenantName: currentTenancy.tenant.name,
          unitId: unitExtraCharge.unitId,
          unitName: unitExtraCharge.unit.name,
          propertyId: unitExtraCharge.unit.property.id,
          propertyName: unitExtraCharge.unit.property.name,
          amount: parsedInput.amount,
          method: parsedInput.method,
        },
        entityId: String(payment.id),
        organizationId: ctx.organization.organizationId,
        userId: ctx.organization.userId,
      });
    });

    await purgeCache({
      model: "UnitExtraCharge",
      orgId: ctx.organization.organizationId,
      mode: "immediate",
    });

    return {
      success: true,
      payload: {
        payment,
        tenantName: currentTenancy.tenant.name,
      },
      message: `Payment of ${parsedInput.amount} recorded successfully for ${currentTenancy.tenant.name}`,
      logged: true,
      pagination: false,
    } as const;
  });
