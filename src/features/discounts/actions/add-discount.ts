"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { TransactionType } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";
import { addDiscountSchema } from "../schemas/add-discount";

export const addDiscount = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(addDiscountSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to add discount without permission",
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

    const discount = await prisma.transaction.create({
      data: {
        amount: parsedInput.amount,
        paidAt: parsedInput.paidAt ?? new Date(),
        method: parsedInput.method,
        description: parsedInput.description,
        ...(parsedInput.reference !== undefined && {
          reference: parsedInput.reference,
        }),
        tenancyId: parsedInput.tenancyId,
        type: TransactionType.VIRTUAL,
      },
    });

    const actionDescription = `Added discount (#${discount.id}) amount ${discount.amount} for tenant '${tenancy.tenant.name}' unit '${tenancy.unit.name}' property '${tenancy.unit.property.name}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Transaction",
        metadata: discount,
        entityId: String(discount.id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization.organizationId,
        id: discount.id,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: tenancy.id,
      },
    ]);

    return {
      success: true,
      payload: discount,
      message: "Discount added successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default addDiscount;
