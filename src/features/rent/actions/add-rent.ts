"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import {
  getConflictingRentWhereClause
} from "@/shared/utils/db";
import { after } from "next/server";
import { addRentSchema } from "../schemas/rent";

export const addRent = actionClient
  .use(
    authorize({
      rent: ["manage"],
    })
  )
  .inputSchema(addRentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to add rent without permission",
          status: "UNAUTHORIZED",
          entityType: "Rent",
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
      after(async () => {
        await logActivity({
          action: `Tried to add rent but conflicting rent exists for unit ${unitId} on ${
            effectiveDateObj.toISOString().split("T")[0]
          }`,
          status: "FAILED",
          entityType: "Rent",
          metadata: { unitId, effectiveDate, amount },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message:
          "A rent already exists for this unit starting on the specified effective date",
        logged: true,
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
      after(async () => {
        await logActivity({
          action: `Tried to add rent to unit with ID ${unitId} but unit not found`,
          status: "FAILED",
          entityType: "Rent",
          metadata: { unitId },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Unit not found or not accessible",
        logged: true,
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
          validFrom: new Date(effectiveDate),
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
    });

    purgeCache([
      {
        model: "Rent",
        orgId: ctx.organization.organizationId,
        id: result.id,
      },
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: unitId,
      },
      {
        model: "Property",
        orgId: ctx.organization.organizationId,
        id: unit.property.id,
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

export default addRent;
