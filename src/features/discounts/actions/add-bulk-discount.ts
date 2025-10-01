"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { TransactionType } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";
import { addBulkDiscountSchema } from "../schemas/add-bulk-discount";

export const addBulkDiscount = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(addBulkDiscountSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to add bulk discount without permission",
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

    const {
      scope,
      tenancyIds,
      propertyId,
      amount,
      paidAt,
      method,
      description,
      reference,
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

    // Create discount transactions for all tenancies
    const discountDate = paidAt ?? new Date();

    const discounts = await prisma.$transaction(
      validTenancies.map((tenancy) =>
        prisma.transaction.create({
          data: {
            amount,
            paidAt: discountDate,
            method,
            description,
            reference,
            tenancyId: tenancy.id,
            type: TransactionType.VIRTUAL,
          },
        })
      )
    );

    const actionDescription = `Added ${discounts.length} bulk discount(s) of amount ${amount} to ${scope} scope`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Transaction",
        metadata: {
          scope,
          count: discounts.length,
          tenancyIds: targetTenancyIds,
        },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    // Purge cache for all affected tenancies and transactions
    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization?.organizationId ?? "",
      },
      ...validTenancies.map((t) => ({
        model: "Tenancy" as const,
        orgId: ctx.organization?.organizationId ?? "",
        id: t.id,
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
