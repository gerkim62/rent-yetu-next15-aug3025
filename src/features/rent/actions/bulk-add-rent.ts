"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { bulkAddRentSchema } from "../schemas/rent";
import { getActiveRentWhereClause } from "@/shared/utils/db";

export const bulkAddRent = actionClient
  .use(
    authorize({
      property: ["write"],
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
      select: { id: true, name: true, property: { select: { name: true } } },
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

    // Use transaction to update previous rents and create new ones
    const result = await prisma.$transaction(async (tx) => {
      // End previous active rents for these units
      await tx.rent.updateMany({
        where: { unitId: { in: unitIds }, ...getActiveRentWhereClause() },
        data: { validUntil: new Date(effectiveDate) },
      });

      // Create new rents
      const newRents = await tx.rent.createManyAndReturn({
        data: unitIds.map((unitId) => ({
          unitId,
          amount,
          validFrom: new Date(effectiveDate),
        })),
      });

      return newRents;
    });

    const actionDescription = `Bulk added rent of $${amount} for ${unitIds.length} units effective ${effectiveDate}`;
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
