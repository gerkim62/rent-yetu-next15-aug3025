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

const bulkAddUnitSchema = z.object({
  units: z.array(
    z.object({
      name: z.string().min(1, "Unit name is required").max(100),
      propertyId: z.number().int().positive(),
      rent: z.object({
        amount: z.number().positive("Rent must be greater than 0"),
      }),
    })
  ),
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
      after(async () => {
        await logActivity({
          action: "Tried to bulk add units without permission",
          status: "UNAUTHORIZED",
          entityType: "Unit",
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

    if (!ctx.organization) {
      after(async () => {
        await logActivity({
          action: "Tried to bulk add units without organizationId",
          status: "FAILED",
          entityType: "Unit",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "Organization not found",
        logged: true,
      } as const;
    }

    // Get unique property IDs
    const propertyIds = [...new Set(parsedInput.units.map(u => u.propertyId))];

    // Ensure all properties belong to the organization
    const properties = await prisma.property.findMany({
      where: {
        id: { in: propertyIds },
        organizationId: ctx.organization.organizationId,
      },
      select: { id: true, name: true },
    });

    const propertyMap = new Map(properties.map(p => [p.id, p]));

    // Check if all properties exist
    const missingProperties = propertyIds.filter(id => !propertyMap.has(id));
    if (missingProperties.length > 0) {
      after(async () => {
        await logActivity({
          action: `Tried to bulk add units to non-existent properties: ${missingProperties.join(", ")}`,
          status: "FAILED",
          entityType: "Unit",
          metadata: parsedInput,
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
        });
      });

      return {
        success: false,
        message: "One or more selected properties not found in your organization",
        logged: true,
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
        after(async () => {
          await logActivity({
            action: "Tried to bulk add units with duplicate names in properties",
            status: "FAILED",
            entityType: "Unit",
            metadata: parsedInput,
            organizationId: ctx.organization.organizationId,
            userId: ctx.organization.userId,
          });
        });

        return {
          success: false,
          message: "One or more units with these names already exist in the selected properties",
          logged: true,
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
    const unitCacheKeys = createdUnits.map(unit => ({
      model: "Unit" as const,
      orgId: ctx.organization.organizationId,
      id: unit.id,
    }));

    const propertyCacheKeys = [...new Set(createdUnits.map(u => u.propertyId))].map(id => ({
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
