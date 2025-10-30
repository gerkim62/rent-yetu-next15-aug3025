"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { PaymentType } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";
import { addBulkDiscountSchema } from "../schemas/add-bulk-discount";

export const addBulkDiscount = actionClient
  .use(
    authorize({
      discount: ["manage"],
    })
  )
  .inputSchema(addBulkDiscountSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const {
      scope,
      tenancyIds,
      propertyId,
      amount,
      paidAt,
      method,
      description,
    } = parsedInput;

    // Determine which tenancies to apply discount to
    let targetTenancyIds: number[] = [];

    if (scope === "property" && propertyId) {
      // Get all active tenancies in the property
      const tenancies = await prisma.tenancy.findMany({
        where: {
          unit: {
            propertyId,
            property: { organizationId: ctx.organization.organizationId },
          },
        },
        select: { id: true },
      });
      targetTenancyIds = tenancies.map((t) => t.id);
    } else {
      // single or selected scope
      targetTenancyIds = tenancyIds;
    }

    if (targetTenancyIds.length === 0) {
      return {
        success: false,
        message: "No tenancies found to apply discount",
        logged: false,
      } as const;
    }

    // Verify all tenancies belong to the organization
    const validTenancies = await prisma.tenancy.findMany({
      where: {
        id: { in: targetTenancyIds },
        unit: { property: { organizationId: ctx.organization.organizationId } },
      },
      select: {
        id: true,
        tenant: { select: { name: true } },
        unit: { select: { name: true, property: { select: { name: true } } } },
      },
    });

    if (validTenancies.length !== targetTenancyIds.length) {
      return {
        success: false,
        message: "Some tenancies not found in your organization",
        logged: false,
      } as const;
    }

    // Create discount rent payments for all tenancies
    const discountDate = paidAt ?? new Date();

    const discounts = await prisma.$transaction(
      validTenancies.map((tenancy) =>
        prisma.rentPayment.create({
          data: {
            amount,
            paidAt: discountDate,
            method,
            description,
            tenancyId: tenancy.id,
            type: PaymentType.VIRTUAL,
          },
        })
      )
    );

    const actionDescription = `Added ${discounts.length} bulk discount(s) of amount ${amount} to ${scope} scope`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "RentPayment",
        metadata: {
          scope,
          count: discounts.length,
          tenancyIds: targetTenancyIds,
        },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    // Purge cache for all affected tenancies and rent payments
    purgeCache([
      {
        model: "RentPayment",
        orgId: ctx.organization?.organizationId ?? "",
        mode: "immediate" as const,
      },
      ...validTenancies.map((t) => ({
        model: "Tenancy" as const,
        orgId: ctx.organization?.organizationId ?? "",
        id: t.id,
        mode: "swr" as const,
      })),
    ]);

    return {
      success: true,
      payload: discounts,
      message: `${discounts.length} discount(s) added successfully`,
      logged: true,
      pagination: false,
    } as const;
  });

export default addBulkDiscount;
