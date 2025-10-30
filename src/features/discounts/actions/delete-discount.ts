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
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { id } = parsedInput;

    // Ensure discount exists and belongs to the organization
    const existingDiscount = await prisma.rentPayment.findFirst({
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

    await prisma.rentPayment.delete({
      where: { id },
    });

    const actionDescription = `Deleted discount (#${id}) amount ${existingDiscount.amount} for tenant '${existingDiscount.tenancy.tenant.name}'`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "RentPayment",
        metadata: existingDiscount,
        entityId: String(id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "RentPayment",
        orgId: ctx.organization.organizationId,
        id,
        mode: "immediate" as const,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: existingDiscount.tenancyId,
        mode: "swr" as const,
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
