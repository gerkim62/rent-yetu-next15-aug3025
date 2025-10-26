"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { diffObjects } from "@/lib/diff";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { TransactionMethod, TransactionType } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";

const editPaymentSchema = z.object({
  id: z.number().int().positive(),
  amount: z.number().positive("Amount must be greater than 0").optional(),
  paidAt: z.coerce.date().optional(),
  method: z.enum(TransactionMethod).optional(),
  description: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  tenancyId: z.number().int().positive().optional(),
  type: z.enum(TransactionType).optional(),
});

export type EditPaymentInput = z.infer<typeof editPaymentSchema>;

export const editPayment = actionClient
  .use(
    authorize({
      payment: ["manage"],
    })
  )
  .inputSchema(editPaymentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Fetch and ensure payment belongs to org
    const existing = await prisma.transaction.findFirst({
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

    const before = await prisma.transaction.findUnique({
      where: { id: parsedInput.id },
      include: {
        tenancy: {
          select: {
            tenant: { select: { name: true } },
            unit: {
              select: { name: true, property: { select: { name: true } } },
            },
          },
        },
      },
    });

    const updated = await prisma.transaction.update({
      where: { id: parsedInput.id },
      data: {
        amount: parsedInput.amount ?? Prisma.skip,
        paidAt: parsedInput.paidAt ?? Prisma.skip,
        method: parsedInput.method ?? Prisma.skip,
        description: parsedInput.description ?? Prisma.skip,
        reference: parsedInput.reference ?? Prisma.skip,
        tenancyId: parsedInput.tenancyId ?? Prisma.skip,
        type: parsedInput.type ?? Prisma.skip,
      },
      include: {
        tenancy: {
          select: {
            id: true,
            tenant: { select: { name: true } },
            unit: {
              select: { name: true, property: { select: { name: true } } },
            },
          },
        },
      },
    });
    let diffText: string;
    if (before) {
      const flatBefore = {
        amount: before.amount,
        paidAt: before.paidAt,
        method: before.method,
        description: before.description,
        reference: before.reference,
        type: before.type,
      };
      const flatUpdated = {
        amount: updated.amount,
        paidAt: updated.paidAt,
        method: updated.method,
        description: updated.description,
        reference: updated.reference,
        type: updated.type,
      };
      diffText = diffObjects(flatBefore, flatUpdated) || "no changes";
    } else {
      diffText = "no changes";
    }
    const actionDescription = `Edited payment (#${updated.id}) changes => ${diffText} | tenant '${updated.tenancy?.tenant.name}' unit '${updated.tenancy?.unit.name}' property '${updated.tenancy?.unit.property.name}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Payment",
        metadata: updated,
        entityId: String(updated.id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization.organizationId,
        id: updated.id,
        mode: "immediate" as const,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: updated.tenancy.id,
        mode: "swr" as const,
      },
    ]);

    return {
      success: true,
      payload: updated,
      message: "Payment updated successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default editPayment;
