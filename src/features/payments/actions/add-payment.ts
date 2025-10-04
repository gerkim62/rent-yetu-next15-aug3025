"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { TransactionMethod, TransactionType } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";

const addPaymentSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  paidAt: z.coerce.date().optional(),
  method: z.nativeEnum(TransactionMethod),
  description: z.string().optional(),
  reference: z.string().optional(),
  tenancyId: z.number().int().positive(),
  type: z.enum(TransactionType),
});

export type AddPaymentInput = z.infer<typeof addPaymentSchema>;

export const addPayment = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(addPaymentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to add payment without permission",
          status: "UNAUTHORIZED",
          entityType: "Payment",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: true,
      } as const;
    }

    // Ensure tenancy belongs to the organization
    const tenancy = await prisma.tenancy.findFirst({
      where: {
        id: parsedInput.tenancyId,
        unit: { property: { organizationId: ctx.organization.organizationId } },
      },
      select: {
        id: true,
        tenant: { select: { name: true } },
        unit: { select: { name: true, property: { select: { name: true } } } },
      },
    });

    if (!tenancy) {
      return {
        success: false,
        message: "Selected tenancy not found in your organization",
        logged: true,
      } as const;
    }

    const payment = await prisma.transaction.create({
      data: {
        amount: parsedInput.amount,
        paidAt: parsedInput.paidAt ?? new Date(),
        method: parsedInput.method,
        description: parsedInput.description,
        reference: parsedInput.reference,
        tenancyId: parsedInput.tenancyId,
        type: parsedInput.type,
      },
    });

    const actionDescription = `Recorded payment (#${payment.id}) amount ${payment.amount} for tenant '${tenancy?.tenant.name}' unit '${tenancy?.unit.name}' property '${tenancy?.unit.property.name}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Payment",
        metadata: payment,
        entityId: String(payment.id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization.organizationId,
        id: payment.id,
      },
      { model: "Tenancy", orgId: ctx.organization.organizationId, id: tenancy.id },
      
    ]);

    return {
      success: true,
      payload: payment,
      message: "Payment recorded successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default addPayment;
