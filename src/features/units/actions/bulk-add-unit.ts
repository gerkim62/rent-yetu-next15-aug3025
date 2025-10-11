"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { Prisma, Unit } from "@prisma/client";
import { z } from "zod";
import { purgeCache } from "@/services/caching/utils";
import { startOfMonth } from "date-fns";
import { upsertUnitSchema } from "@/features/units/schemas/upsert-unit";

const bulkAddUnitSchema = z.object({
  units: z.array(upsertUnitSchema).min(1, "At least one unit must be provided"),
});

export type BulkAddUnitInput = z.infer<typeof bulkAddUnitSchema>;

export const bulkAddUnit = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(bulkAddUnitSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Get unique property IDs
    const propertyIds = [
      ...new Set(parsedInput.units.map((u) => u.propertyId)),
    ];

    // Ensure all properties belong to the organization
    const properties = await prisma.property.findMany({
      where: {
        id: { in: propertyIds },
        organizationId: ctx.organization.organizationId,
      },
      select: { id: true, name: true },
    });

    const propertyMap = new Map(properties.map((p) => [p.id, p]));

    // Check if all properties exist
    const missingProperties = propertyIds.filter((id) => !propertyMap.has(id));
    if (missingProperties.length > 0) {
      return {
        success: false,
        message:
          "One or more selected properties not found in your organization",
        logged: false,
      } as const;
    }

    let createdUnits: Unit[];
    try {
      createdUnits = await prisma.$transaction(async (tx) => {
        const units: Unit[] = [];
        for (const unitInput of parsedInput.units) {
          const unit = await tx.unit.create({
            data: {
              name: unitInput.name,
              rentHistory: {
                create: {
                  amount: unitInput.rent.amount,
                  validUntil: null,
                  validFrom: startOfMonth(new Date()),
                },
              },
              propertyId: unitInput.propertyId,
            },
          });
          units.push(unit);
        }
        return units;
      });
    } catch (error) {
      const isUniqueConstraintsError =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";

      if (isUniqueConstraintsError) {
        return {
          success: false,
          message:
            "One or more units with these names already exist in the selected properties",
          logged: false,
        } as const;
      }

      // For other errors, rethrow to be handled by outer catch or framework
      throw error;
    }

    // Log each successful creation
    for (const unit of createdUnits) {
      const property = propertyMap.get(unit.propertyId);
      if (!property) {
        // This should not happen since we validated properties exist
        console.error(
          `Property with ID ${unit.propertyId} not found for logging purposes`
        );
        continue;
      }
      const actionDescription = `Created unit '${unit.name}' (#${unit.id}) in property '${property.name}'`;
      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "Unit",
          metadata: unit,
          entityId: unit.id.toString(),
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
        });
      });
    }

    // Purge cache for created units and affected properties
    const unitCacheKeys = createdUnits.map((unit) => ({
      model: "Unit" as const,
      orgId: ctx.organization.organizationId,
      id: unit.id,
    }));

    const propertyCacheKeys = [
      ...new Set(createdUnits.map((u) => u.propertyId)),
    ].map((id) => ({
      model: "Property" as const,
      id,
      orgId: ctx.organization.organizationId,
    }));

    purgeCache([...unitCacheKeys, ...propertyCacheKeys]);

    return {
      success: true,
      payload: createdUnits,
      message: `${createdUnits.length} units added successfully`,
      logged: true,
      pagination: false,
    } as const;
  });

export default bulkAddUnit;
