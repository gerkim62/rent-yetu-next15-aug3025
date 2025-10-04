import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/shared/utils/pagination";
import z from "zod";
import { getActiveRentWhereClause } from "@/shared/utils/db";
import { Prisma } from "@prisma/client";
import { enrollToCaching } from "@/services/caching/utils";

const Schema = z
  .object({
    page: z.number().int().min(1, "Page must be at least 1").catch(1),
    limit: z
      .number()
      .int()
      .min(1, "Limit must be at least 1")
      .max(100, "Limit cannot exceed 100")
      .catch(10),
    property: z.string(),
  })
  .transform((data) => ({
    ...data,
    offset: (data.page - 1) * data.limit,
  }));

export const getRents = actionClient
  .inputSchema(Schema)
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ parsedInput: { page, limit, offset, property }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access rents without permission",
          status: "UNAUTHORIZED",
          entityType: "Rent",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: "You do not have permission to view rents.",
        logged: true as const,
      };
    }

    try {
      const unitWhere: Prisma.UnitWhereInput =
        property !== "all"
          ? {
              property: {
                id: Number(property),
                organizationId: ctx.organization.organizationId,
              },
            }
          : {
              property: { organizationId: ctx.organization.organizationId },
            };

      const { units, count, properties, latestRentMap } =
        await fetchRentsWithCaching({
          unitWhere,
          organizationId: ctx.organization.organizationId,
          limit,
          offset,
        });

      const rents = units
        .map((unit) => {
          const currentRent = unit.rentHistory[0];
          if (!currentRent) return null;
          const latestRent = latestRentMap.get(unit.id) ?? null;
          return {
            ...currentRent,
            unit: {
              id: unit.id,
              name: unit.name,
              property: unit.property,
            },
            latestRent: latestRent ? { validFrom: latestRent.validFrom } : null,
          };
        })
        .filter(Boolean);

      return {
        success: true as const,
        message: "Rents fetched successfully",
        logged: false as const,
        payload: { rents, properties },
        pagination: createPaginationMeta({ page, limit, total: count }),
      };
    } catch (error) {
      console.error("Error fetching rents:", error);
      after(async () => {
        await logActivity({
          action: "Failed to retrieve rents list due to database error",
          status: "FAILED",
          entityType: "Rent",
          metadata: {
            filters: { property, page, limit },
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: "Failed to fetch rents",
        logged: true as const,
      };
    }
  });

async function fetchRentsWithCaching({
  unitWhere,
  organizationId,
  limit,
  offset,
}: {
  unitWhere: Prisma.UnitWhereInput;
  organizationId: string;
  limit: number;
  offset: number;
}) {
  "use cache";
  enrollToCaching({
    model: "Rent",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Property",
    orgId: organizationId,
  });

  const [units, count, properties, latestRents] = await Promise.all([
    prisma.unit.findMany({
      where: { ...unitWhere },
      include: {
        property: true,
        rentHistory: {
          where: {
            ...getActiveRentWhereClause(),
          },
          take: 1,
          orderBy: { validFrom: "desc" },
        },
      },
      take: limit,
      skip: offset,
      orderBy: { createdAt: "desc" },
    }),
    prisma.unit.count({
      where: { ...unitWhere },
    }),
    prisma.property.findMany({
      where: { organizationId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    // Fetch the latest rent (most recent validFrom) for each unit, regardless of active status
    prisma.rent.findMany({
      where: {
        unit: { ...unitWhere },
      },
      select: {
        unitId: true,
        validFrom: true,
      },
      orderBy: { validFrom: "desc" },
      distinct: ["unitId"],
    }),
  ]);

  const latestRentMap = new Map(latestRents.map((rent) => [rent.unitId, rent]));

  return { units, count, properties, latestRentMap };
}

export default getRents;
