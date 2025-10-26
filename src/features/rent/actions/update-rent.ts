"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import {
  getConflictingRentWhereClause,
  getActiveTenancyWhereClause
} from "@/shared/utils/db";
import { after } from "next/server";
import { updateRentSchema } from "../schemas/rent";
import { sendRentChangeSms } from "@/shared/server/sms";

export const updateRent = actionClient
  .use(
    authorize({
      rent: ["manage"],
    })
  )
  .inputSchema(updateRentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { unitId, amount, effectiveDate } = parsedInput;

    console.log(`received time ${new Date(effectiveDate).valueOf()}`);

    // there must not exist another rent for the effective date and unit
    const effectiveDateObj = new Date(effectiveDate);
    const conflictingRent = await prisma.rent.findFirst({
      where: {
        unitId,
        ...getConflictingRentWhereClause(effectiveDateObj),
      },
    });
    if (conflictingRent) {
      return {
        success: false,
        message:
          "A rent already exists for this unit starting on the specified effective date",
        logged: false,
      } as const;
    }

    // Ensure the unit belongs to the same organization
    const unit = await prisma.unit.findFirst({
      where: {
        id: unitId,
        property: { organizationId: ctx.organization.organizationId },
      },
      select: {
        id: true,
        name: true,
        property: { select: { name: true, id: true } },
      },
    });

    if (!unit) {
      return {
        success: false,
        message: "Unit not found or not accessible",
        logged: false,
      } as const;
    }

    // Use transaction to update previous rent and create new one
    const result = await prisma.$transaction(async (tx) => {
      // End previous active rent
      const previousEndDate = new Date(effectiveDate);
      previousEndDate.setDate(previousEndDate.getDate() - 1);
      await tx.rent.updateMany({
        where: {
          unitId,
          // does not already have an end date
          // NOTE: Do not use ...getActiveRentWhereClause() since we want to close only rents that are not closed yet, not necessarily active today
          validUntil: null,
        },
        data: { validUntil: previousEndDate },
      });

      // Create new rent
      const newRent = await tx.rent.create({
        data: {
          unitId,
          amount,
          // effective date
          validFrom: effectiveDate,
        },
      });

      return newRent;
    });

    const actionDescription = `Added rent of ${amount} for unit '${unit.name}' (property '${unit.property.name}') effective ${effectiveDate}`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Rent",
        entityId: String(result.id),
        metadata: { input: parsedInput },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });

      // Send automatic SMS if enabled and there's a current tenant
      const currentTenancy = await prisma.tenancy.findFirst({
        where: {
          unitId,
          ...getActiveTenancyWhereClause(),
        },
        include: { tenant: true },
        orderBy: { assignedAt: "desc" },
        take: 1,
      });

      if (currentTenancy) {
        await sendRentChangeSms({
          organizationId: ctx.organization.organizationId,
          tenantId: currentTenancy.tenantId,
          newRentAmount: result.amount,
          effectiveDate: result.validFrom,
          userId: ctx.organization.userId,
        });
      }
    });

    purgeCache([
      {
        model: "Rent",
        orgId: ctx.organization.organizationId,
        id: result.id,
        mode: "immediate" as const,
      },
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: unitId,
        mode: "swr" as const,
      },
      {
        model: "Property",
        orgId: ctx.organization.organizationId,
        id: unit.property.id,
        mode: "swr" as const,
      },
    ]);

    return {
      success: true,
      message: "Rent added successfully",
      logged: true,
      payload: result,
      pagination: false,
    } as const;
  });

export default updateRent;
