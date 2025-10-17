import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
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
    q: z.string().catch(""),
  })
  .transform((data) => ({
    ...data,
    offset: (data.page - 1) * data.limit,
  }));

export const getRents = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        rent: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(
    async ({ parsedInput: { page, limit, offset, property, q }, ctx }) => {
      const searchQuery = q || "";
      try {
        // Base unit where clause scoped to organization and optionally to a property
        const baseUnitWhere: Prisma.UnitWhereInput =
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

        // If the user hasn't selected a specific property, do not show rents to avoid confusion
        // Return properties (for selector) but an empty rents list/pagination so the UI can prompt selection
        const trimmedSearch = (searchQuery || "").trim();
        if (property === "all" && !trimmedSearch) {
          // still fetch properties to populate the selector
          const properties = await prisma.property.findMany({
            where: { organizationId: ctx.organization.organizationId },
            orderBy: { name: "asc" },
            select: { id: true, name: true },
          });

          return {
            success: true as const,
            message: "Rents fetched successfully",
            logged: false as const,
            payload: { rents: [], properties },
            pagination: createPaginationMeta({ page, limit, total: 0 }),
          };
        }

        // Apply search filters (if any) on top of baseUnitWhere
        let unitWhere: Prisma.UnitWhereInput = baseUnitWhere;
        if (trimmedSearch) {
          const orFilters: Prisma.UnitWhereInput[] = [
            { name: { contains: trimmedSearch, mode: "insensitive" } },
          ];
          if (!isNaN(Number(trimmedSearch))) {
            orFilters.push({ id: Number(trimmedSearch) });
          }

          unitWhere = { AND: [baseUnitWhere, { OR: orFilters }] };
        }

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
              latestRent: latestRent
                ? { validFrom: latestRent.validFrom }
                : null,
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
        return {
          success: false as const,
          message: "Failed to fetch rents",
          logged: false as const,
        };
      }
    }
  );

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
  enrollToCaching([
    { model: "Rent", orgId: organizationId },
    { model: "Unit", orgId: organizationId },
    { model: "Property", orgId: organizationId },
  ]);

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
