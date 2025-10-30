"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { PaymentType } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";
import { addDiscountSchema } from "../schemas/add-discount";

export const addDiscount = actionClient
  .use(
    authorize({
      discount: ["manage"],
    })
  )
  .inputSchema(addDiscountSchema)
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

    const discount = await prisma.rentPayment.create({
      data: {
        amount: parsedInput.amount,
        paidAt: parsedInput.paidAt ?? new Date(),
        method: parsedInput.method,
        description: parsedInput.description,
        ...(parsedInput.reference !== undefined && {
          reference: parsedInput.reference,
        }),
        tenancyId: parsedInput.tenancyId,
        type: PaymentType.VIRTUAL,
      },
    });

    const actionDescription = `Added discount (#${discount.id}) amount ${discount.amount} for tenant '${tenancy.tenant.name}' unit '${tenancy.unit.name}' property '${tenancy.unit.property.name}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "RentPayment",
        metadata: discount,
        entityId: String(discount.id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "RentPayment",
        orgId: ctx.organization.organizationId,
        id: discount.id,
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
      payload: discount,
      message: "Discount added successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default addDiscount;
