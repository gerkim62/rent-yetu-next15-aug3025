"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { PaymentMethod } from "@/prisma.gen/enums";

const editPaymentSchema = z.object({
  id: z.number().int().positive(),
  amount: z.number().positive("Amount must be greater than 0").optional(),
  paidAt: z.coerce.date().optional(),
  method: z.nativeEnum(PaymentMethod).optional(),
  description: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  tenancyId: z.number().int().positive().optional(),
});

export type EditPaymentInput = z.infer<typeof editPaymentSchema>;

export const editPayment = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(editPaymentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to edit payment without permission",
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

    // Fetch and ensure payment belongs to org
    const existing = await prisma.payment.findFirst({
      where: {
        id: parsedInput.id,
        tenancy: {
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
      },
      select: { id: true, tenancyId: true },
    });

    if (!existing) {
      return {
        success: false,
        message: "Payment not found",
        logged: true,
      } as const;
    }

    // If tenancyId change requested, validate it belongs to org
    if (parsedInput.tenancyId && parsedInput.tenancyId !== existing.tenancyId) {
      const tenancy = await prisma.tenancy.findFirst({
        where: {
          id: parsedInput.tenancyId,
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
        select: { id: true },
      });
      if (!tenancy) {
        return {
          success: false,
          message: "Selected tenancy not found in your organization",
          logged: true,
        } as const;
      }
    }

    const updated = await prisma.payment.update({
      where: { id: parsedInput.id },
      data: {
        amount: parsedInput.amount ?? undefined,
        paidAt: parsedInput.paidAt ?? undefined,
        method: parsedInput.method ?? undefined,
        description: parsedInput.description ?? undefined,
        reference: parsedInput.reference ?? undefined,
        tenancyId: parsedInput.tenancyId ?? undefined,
      },
    });

    after(async () => {
      await logActivity({
        action: "Edited payment",
        status: "SUCCEEDED",
        entityType: "Payment",
        metadata: updated,
        entityId: String(updated.id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    return {
      success: true,
      payload: updated,
      message: "Payment updated successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default editPayment;
