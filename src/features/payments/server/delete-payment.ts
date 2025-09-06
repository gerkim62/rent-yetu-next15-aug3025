"use server";

import { logActivity } from "@/features/shared/helpers/logging";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const deletePayment = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(
    z.object({
      id: z.number().int().positive(),
    })
  )
  .action(async ({ parsedInput: { id }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to delete payment without permission",
          status: "UNAUTHORIZED",
          entityType: "Payment",
          metadata: ctx,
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

    // Ensure payment belongs to org
    const existing = await prisma.payment.findFirst({
      where: {
        id,
        tenancy: {
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
      },
      select: { id: true },
    });

    if (!existing) {
      return {
        success: false,
        message: "Payment not found",
        logged: true,
      } as const;
    }

    const deleted = await prisma.payment.delete({ where: { id } });

    after(async () => {
      await logActivity({
        action: "Deleted payment",
        status: "SUCCEEDED",
        entityType: "Payment",
        metadata: { id },
        entityId: String(id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    return {
      success: true,
      message: "Payment deleted successfully",
      logged: true,
      pagination: false,
      payload: deleted,
    } as const;
  });

export default deletePayment;
