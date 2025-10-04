"use server";

import { logActivity } from "@/shared/server/logging";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { purgeCache } from "@/services/caching/utils";

export const deletePayment = actionClient
  .use(
    authorize({
      property: ["manage"],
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
    const existing = await prisma.transaction.findFirst({
      where: {
        id,
        tenancy: {
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
      },
      include: {
        tenancy: {
          select: {
            tenant: { select: { name: true } },
            id: true,
            unit: {
              select: { name: true, property: { select: { name: true } } },
            },
          },
        },
      },
    });

    if (!existing) {
      return {
        success: false,
        message: "Payment not found",
        logged: true,
      } as const;
    }

    const deleted = await prisma.transaction.delete({ where: { id } });

    const actionDescription = `Deleted payment (#${id}) for tenant '${existing?.tenancy?.tenant.name}' unit '${existing?.tenancy?.unit.name}' property '${existing?.tenancy?.unit.property.name}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Payment",
        metadata: { id },
        entityId: String(id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization.organizationId,
        id: deleted.id,
      },  { model: "Tenancy", orgId: ctx.organization.organizationId, id: existing.tenancy.id },
     
    ]);
    return {
      success: true,
      message: "Payment deleted successfully",
      logged: true,
      pagination: false,
      payload: deleted,
    } as const;
  });

export default deletePayment;
