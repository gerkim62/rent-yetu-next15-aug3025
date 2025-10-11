"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { Unit } from "@prisma/client";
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
        message: "One or more selected properties not found in your workspace",
        logged: false,
      } as const;
    }

    // Process all units in parallel
    const results = await Promise.all(
      parsedInput.units.map(async (unitInput) => {
        try {
          // Check if unit already exists
          const existingUnit = await prisma.unit.findFirst({
            where: {
              name: unitInput.name,
              propertyId: unitInput.propertyId,
            },
          });

          if (existingUnit) {
            return {
              success: false,
              input: unitInput,
              reason: "Unit already exists",
            };
          }

          // Create the unit with tenant if provided
          const unit = await prisma.$transaction(async (tx) => {
            const createdUnit = await tx.unit.create({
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
                ...(unitInput.tenant && {
                  tenant: {
                    create: {
                      name: unitInput.tenant.name,
                      email: unitInput.tenant.email,
                      phone: unitInput.tenant.phone,
                      balance: unitInput.tenant.balance,
                      organizationId: ctx.organization.organizationId,
                    },
                  },
                }),
              },
            });
            return createdUnit;
          });

          return {
            success: true,
            unit,
            input: unitInput,
          };
        } catch (error) {
          console.error(`Error creating unit ${unitInput.name}:`, error);
          return {
            success: false,
            input: unitInput,
            reason: "Error during creation",
          };
        }
      })
    );

    // Separate successful and failed results
    const createdUnits: Unit[] = [];
    const skippedUnits: Array<{
      name: string;
      propertyId: number;
      reason: string;
    }> = [];
    let unitsWithTenants = 0;

    results.forEach((result) => {
      if (result.success && result.unit) {
        createdUnits.push(result.unit);
        if (result.input.tenant) {
          unitsWithTenants++;
        }
      } else {
        skippedUnits.push({
          name: result.input.name,
          propertyId: result.input.propertyId,
          reason: result.reason || "Unknown error",
        });
      }
    });

    // Create single activity log
    if (createdUnits.length > 0) {
      const actionDescription = `Added ${createdUnits.length} unit${
        createdUnits.length > 1 ? "s" : ""
      } (${unitsWithTenants} with tenant${unitsWithTenants !== 1 ? "s" : ""})`;

      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "Unit",
          metadata: {
            created: createdUnits.map((u) => ({
              id: u.id,
              name: u.name,
              propertyId: u.propertyId,
            })),
            skipped: skippedUnits,
            totalAttempted: parsedInput.units.length,
            totalCreated: createdUnits.length,
            totalSkipped: skippedUnits.length,
          },
          entityId: createdUnits.map((u) => u.id.toString()).join(","),
          organizationId: ctx.organization.organizationId,
          userId: ctx.organization.userId,
        });
      });
    }

    // Purge cache for created units and affected properties
    if (createdUnits.length > 0) {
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
    }

    // Build response message
    let message = "";
    if (createdUnits.length > 0 && skippedUnits.length === 0) {
      message = `${createdUnits.length} unit${
        createdUnits.length > 1 ? "s" : ""
      } added successfully`;
    } else if (createdUnits.length > 0 && skippedUnits.length > 0) {
      message = `${createdUnits.length} unit${
        createdUnits.length > 1 ? "s" : ""
      } added, ${skippedUnits.length} skipped`;
    } else {
      message = `No units added. ${skippedUnits.length} unit${
        skippedUnits.length > 1 ? "s" : ""
      } already exist${skippedUnits.length === 1 ? "s" : ""}`;
    }

    return {
      success: createdUnits.length > 0,
      payload: {
        created: createdUnits,
        skipped: skippedUnits,
        results,
      },
      message,
      logged: createdUnits.length > 0,
      pagination: false,
    } as const;
  });

export default bulkAddUnit;
