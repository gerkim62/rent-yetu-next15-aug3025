"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import {
  getConflictingRentWhereClause,
  getActiveTenancyWhereClause,
} from "@/shared/utils/db";
import { after } from "next/server";
import { subDays } from "date-fns";
import { bulkUpdateRentSchema } from "../schemas/rent";
import { sendRentChangeSms } from "@/shared/server/sms";

export const bulkUpdateRent = actionClient
  .use(
    authorize({
      rent: ["manage"],
    })
  )
  .inputSchema(bulkUpdateRentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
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
      return {
        success: false,
        message: "Some units not found or not accessible",
        logged: false,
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
      return {
        success: false,
        message: `Found ${conflictingRents} rent entries that overlap with the specified effective date.`,
        logged: false,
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
          validFrom: effectiveDate,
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

      // Send automatic SMS to current tenants of affected units
      const currentTenancies = await prisma.tenancy.findMany({
        where: {
          unitId: { in: unitIds },
          ...getActiveTenancyWhereClause(),
        },
        include: { tenant: true },
        orderBy: { assignedAt: "desc" },
      });

      // Group by unit to get the most recent tenancy per unit
      const tenanciesByUnit = new Map<number, (typeof currentTenancies)[0]>();
      for (const tenancy of currentTenancies) {
        if (!tenanciesByUnit.has(tenancy.unitId)) {
          tenanciesByUnit.set(tenancy.unitId, tenancy);
        }
      }

      // Send SMS to each current tenant
      await Promise.all(
        Array.from(tenanciesByUnit.values()).map((tenancy) =>
          sendRentChangeSms({
            organizationId: ctx.organization.organizationId,
            tenantId: tenancy.tenantId,
            newRentAmount: amount,
            effectiveDate: effectiveDate,
            userId: ctx.organization.userId,
          })
        )
      );
    });

    // Purge cache for all affected models (omit id to purge all instances for the org)
    purgeCache([
      {
        model: "Rent",
        orgId: ctx.organization?.organizationId || "",
        mode: "immediate" as const,
      },
      {
        model: "Unit",
        orgId: ctx.organization?.organizationId || "",
        mode: "swr" as const,
      },
      {
        model: "Property",
        orgId: ctx.organization?.organizationId || "",
        mode: "swr" as const,
      },
    ]);

    return {
      success: true,
      message: "Rents added successfully",
      logged: true,
      payload: result,
      pagination: false,
    } as const;
  });

export default bulkUpdateRent;
