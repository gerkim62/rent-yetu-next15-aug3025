"use server";

import { upsertUnitSchema } from "@/features/units/schemas/upsert-unit";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { zonedStartOfDay, zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import { purgeCache } from "@/services/caching/utils";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { logActivity } from "@/shared/server/logging";
import { Unit } from "@prisma/client";
import { after } from "next/server";
import { z } from "zod";

const bulkAddUnitSchema = z.object({
  units: z.array(upsertUnitSchema).min(1, "At least one unit must be provided"),
});

export type BulkAddUnitInput = z.infer<typeof bulkAddUnitSchema>;

type UnitResult = {
  success: boolean;
  unit?: Unit;
  input: z.infer<typeof upsertUnitSchema>;
  reason?: string;
};

export type CreatedUnitResult = {
  id: number;
  name: string;
  propertyId: number;
  rent: {
    amount: number;
  };
  tenant: z.infer<typeof upsertUnitSchema>["tenant"];
};

export type SkippedUnitResult = {
  name: string;
  propertyId: number;
  reason: string;
  rent: {
    amount: number;
  };
  tenant: z.infer<typeof upsertUnitSchema>["tenant"] | null;
};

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
            } satisfies UnitResult;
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
                    validFrom: zonedStartOfMonth(new Date(), LOCAL_TIMEZONE),
                  },
                },
                propertyId: unitInput.propertyId,
                ...(unitInput.tenant && {
                  tenancies: {
                    create: {
                      assignedAt: zonedStartOfDay(new Date(), LOCAL_TIMEZONE),
                      removedAt: null,
                      tenant: {
                        create: {
                          name: unitInput.tenant.name,
                          email: unitInput.tenant.email || null,
                          phone: unitInput.tenant.phone,
                        },
                      },
                      ...(unitInput.tenant.balance !== 0 && {
                        transactions: {
                          create: {
                            amount: unitInput.tenant.balance,
                            type: "VIRTUAL",
                            method: "CASH",
                            description: "Initial balance",
                          },
                        },
                      }),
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
          } satisfies UnitResult;
        } catch (error) {
          console.error(`Error creating unit ${unitInput.name}:`, error);
          return {
            success: false,
            input: unitInput,
            reason: "Error during creation",
          } satisfies UnitResult;
        }
      })
    );

    // Separate successful and failed results
    const createdUnits: CreatedUnitResult[] = [];
    const skippedUnits: SkippedUnitResult[] = [];
    let unitsWithTenants = 0;

    results.forEach((result) => {
      if (result.success && result.unit) {
        createdUnits.push({
          id: result.unit.id,
          name: result.unit.name,
          propertyId: result.unit.propertyId,
          rent: { amount: result.input.rent.amount },
          tenant: result.input.tenant,
        });
        if (result.input.tenant) {
          unitsWithTenants++;
        }
      } else {
        skippedUnits.push({
          name: result.input.name,
          propertyId: result.input.propertyId,
          reason: result.reason || "Unknown error",
          rent: { amount: result.input.rent.amount },
          tenant: result.input.tenant ?? null,
        });
      }
    });

    // Create single activity log
    if (createdUnits.length > 0) {
      const propertyId = parsedInput.units[0]?.propertyId || 0;
      const property = propertyMap.get(propertyId);
      const actionDescription = `Added ${createdUnits.length} unit${
        createdUnits.length > 1 ? "s" : ""
      } (${unitsWithTenants} with tenant${
        unitsWithTenants !== 1 ? "s" : ""
      }) to property '${property?.name || "Unknown"}'`;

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

      purgeCache([
        ...unitCacheKeys.map(key => ({ ...key, mode: "immediate" as const })),
        ...propertyCacheKeys.map(key => ({ ...key, mode: "swr" as const })),
        {
          model: "Tenant",
          orgId: ctx.organization.organizationId,
          mode: "swr" as const,
        },
      ]);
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
      success: true,
      payload: {
        created: createdUnits satisfies CreatedUnitResult[],
        skipped: skippedUnits satisfies SkippedUnitResult[],
        results,
      },
      message,
      logged: createdUnits.length > 0,
      pagination: false,
    } as const;
  });

export default bulkAddUnit;
