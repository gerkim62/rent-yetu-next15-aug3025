"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { subDays } from "date-fns";
import { after } from "next/server";
import { bulkAddRentSchema } from "../schemas/rent";
import { getConflictingRentWhereClause } from "@/shared/utils/db";

export const bulkAddRent = actionClient
  .use(
    authorize({
      rent: ["manage"],
    })
  )
  .inputSchema(bulkAddRentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to bulk add rent without permission",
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

    const { unitIds, amount, effectiveDate } = parsedInput;

    // Ensure all units belong to the same organization
    const units = await prisma.unit.findMany({
      where: {
        id: { in: unitIds },
        property: { organizationId: ctx.organization.organizationId },
      },
      select: {
        id: true,
        name: true,
        property: { select: { name: true, id: true } },
      },
    });

    if (units.length !== unitIds.length) {
      after(async () => {
        await logActivity({
          action: `Tried to bulk add rent to units ${unitIds.join(
            ", "
          )} but some units not found`,
          status: "FAILED",
          entityType: "Rent",
          metadata: { unitIds },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Some units not found or not accessible",
        logged: true,
      } as const;
    }

    console.log(units, "fetched units for bulk rent addition");

    // check if any of the units have a conflicting rent for the effective date
    const effectiveDateObj = new Date(effectiveDate);
    const conflictingRents = await prisma.rent.count({
      where: {
        unitId: { in: unitIds },
        ...getConflictingRentWhereClause(effectiveDateObj),
      },
    });
    console.log(conflictingRents, "conflicting rents count");   
    if (conflictingRents > 0) {
      after(async () => {
        await logActivity({
          action: `Tried to bulk add rent but conflicting rents exist for units ${unitIds.join(
            ", "
          )} on ${effectiveDateObj.toISOString().split("T")[0]}`,
          status: "FAILED",
          entityType: "Rent",
          metadata: {
            unitIds,
            effectiveDate,
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: `Found ${conflictingRents} rent entries that overlap with the specified effective date.`,
        logged: true,
      } as const;
    }

    // previous day in date-fns
    const previousDay = subDays(new Date(effectiveDate), 1);
    // Use transaction to update previous rents and create new ones
    const result = await prisma.$transaction(async (tx) => {
      // End previous active rents for these units
      await tx.rent.updateMany({
        where: {
          unitId: { in: unitIds },

          // NOTE: Do not use ...getActiveRentWhereClause() since we want to close only rents that are not closed yet, not necessarily active today
          validUntil: null,
        },
        data: { validUntil: previousDay },
      });

      // Create new rents
      const newRents = await tx.rent.createManyAndReturn({
        data: unitIds.map((unitId) => ({
          unitId,
          amount,
          validFrom: new Date(effectiveDate),
        })),
      });

      console.log("New rents created:", newRents);

      return newRents;
    });

    const actionDescription = `Bulk added rent of ${amount} for ${unitIds.length} units effective ${effectiveDate}`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Rent",
        metadata: { input: parsedInput, createdRents: result.length },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    // Purge cache for all affected units and rents
    const cacheKeys = [
      // Purge all rents for the organization since we modified existing rents too

      ...result.map((rent) => ({
        model: "Rent" as const,
        orgId: ctx.organization?.organizationId || "",
        id: rent.id,
      })),
      ...unitIds.map((unitId) => ({
        model: "Unit" as const,
        orgId: ctx.organization?.organizationId || "",
        id: unitId,
      })),
      // units' properties
      ...units.map((unit) => ({
        model: "Property" as const,
        orgId: ctx.organization?.organizationId || "",
        id: unit.property.id,
      })),
    ];
    purgeCache(cacheKeys);

    return {
      success: true,
      message: "Rents added successfully",
      logged: true,
      payload: result,
      pagination: false,
    } as const;
  });

export default bulkAddRent;
