"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { sendPaymentRecordedSms } from "@/shared/server/sms";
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
      payment: ["manage"],
    })
  )
  .inputSchema(addPaymentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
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
        tenant: { select: { id: true, name: true } },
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

      // Send automatic SMS if enabled
      await sendPaymentRecordedSms({
        organizationId: ctx.organization.organizationId,
        tenantId: tenancy.tenant.id,
        paymentAmount: payment.amount,
        userId: ctx.organization.userId,
      });
    });

    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization.organizationId,
        id: payment.id,
        mode: "immediate" as const,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: tenancy.id,
        mode: "swr" as const,
      },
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
