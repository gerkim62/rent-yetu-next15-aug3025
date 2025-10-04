"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { purgeCache } from "@/services/caching/utils";

const deleteDiscountSchema = z.object({
  id: z.number().int().positive(),
});

export const deleteDiscount = actionClient
  .use(
    authorize({
      discount: ["manage"],
    })
  )
  .inputSchema(deleteDiscountSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to delete discount without permission",
          status: "UNAUTHORIZED",
          entityType: "Transaction",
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

    const { id } = parsedInput;

    // Ensure discount exists and belongs to the organization
    const existingDiscount = await prisma.transaction.findFirst({
      where: {
        id,
        type: "VIRTUAL",
        tenancy: {
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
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

    if (!existingDiscount) {
      return {
        success: false,
        message: "Discount not found in your organization",
        logged: false,
      } as const;
    }

    await prisma.transaction.delete({
      where: { id },
    });

    const actionDescription = `Deleted discount (#${id}) amount ${existingDiscount.amount} for tenant '${existingDiscount.tenancy.tenant.name}'`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Transaction",
        metadata: existingDiscount,
        entityId: String(id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization.organizationId,
        id,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: existingDiscount.tenancyId,
      },
    ]);

    return {
      success: true,
      payload: existingDiscount,
      message: "Discount deleted successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default deleteDiscount;
