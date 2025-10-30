import actionClient from "@/lib/safe-action";
import "server-only";
import { unitsFilterSchema } from "../schemas/filters";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { enrollToCaching } from "@/services/caching/utils";
import { Prisma } from "@prisma/client";
import { getActiveRentWhereClause, getActiveTenancyWhereClause } from "@/shared/utils/db";

export const getUnits = actionClient
  .inputSchema(unitsFilterSchema.extend(PaginationInputSchema.in.shape))
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(
    async ({ parsedInput: { property, search, status, limit, page }, ctx }) => {
      // Build filters
      const trimmedSearch = (search || "").trim();
      const andFilters: Prisma.UnitWhereInput[] = [];

      console.log(
        `Filters - Property: ${property}, Status: ${status}, Search: ${trimmedSearch}`
      ); // Debug log

      // Always scope to organization and optional property
      andFilters.push({
        property: {
          organizationId: ctx.organization.organizationId,
          ...(property !== "all" ? { id: property } : {}),
        },
      });

      // Status filter
      if (status !== "all") {
        if (status === "occupied") {
          andFilters.push({
            tenancies: { some: getActiveTenancyWhereClause() },
          });
        } else if (status === "vacant") {
          andFilters.push({
            tenancies: { none: getActiveTenancyWhereClause() },
          });
        }
      }

      // Search across unit name, property name/location, tenant name, attributes, rent payments
      if (trimmedSearch) {
        const or: Prisma.UnitWhereInput[] = [
          { name: { contains: trimmedSearch, mode: "insensitive" } },
          {
            property: {
              name: { contains: trimmedSearch, mode: "insensitive" },
            },
          },
          {
            property: {
              location: { contains: trimmedSearch, mode: "insensitive" },
            },
          },
          {
            tenancies: {
              some: {
                tenant: {
                  name: { contains: trimmedSearch, mode: "insensitive" },
                },
              },
            },
          },
          {
            tenancies: {
              some: {
                rentPayments: {
                  some: {
                    OR: [
                      {
                        reference: {
                          contains: trimmedSearch,
                          mode: "insensitive",
                        },
                      },
                      {
                        description: {
                          contains: trimmedSearch,
                          mode: "insensitive",
                        },
                      },
                    ],
                  },
                },
              },
            },
          },
        ];

        if (!isNaN(Number(trimmedSearch))) {
          or.push({ id: Number(trimmedSearch) });
        }

        andFilters.push({ OR: or });
      }

      const where: Prisma.UnitWhereInput = andFilters.length
        ? { AND: andFilters }
        : {};

      // Build separate where for stats (exclude search and status filters)
      const statsAndFilters: Prisma.UnitWhereInput[] = [
        {
          property: {
            organizationId: ctx.organization.organizationId,
          },
        },
      ];

      const statsWhere: Prisma.UnitWhereInput = statsAndFilters.length
        ? { AND: statsAndFilters }
        : {};

      try {
        // Fetch units and related count plus property options for filters/UI
        const {
          units,
          unitsCount,
          properties,
          statsUnitsCount,
          occupiedUnitsCount,
          totalRentAmount,
        } = await fetchUnitsWithCaching({
          where,
          statsWhere,
          organizationId: ctx.organization.organizationId,
          limit,
          page,
        });

        return {
          success: true,
          message: "Units fetched successfully",
          logged: false,
          payload: units,
          properties,
          pagination: createPaginationMeta({
            limit,
            page,
            total: unitsCount,
          }),
          stats: {
            totalUnits: statsUnitsCount,
            occupiedUnits: occupiedUnitsCount,
            vacantUnits: statsUnitsCount - occupiedUnitsCount,
            totalRent: totalRentAmount,
          },
        };
      } catch (error) {
        console.error("Error fetching units:", error);
        return {
          success: false,
          message: "Failed to fetch units",
          logged: false,
        };
      }
    }
  );

export default getUnits;

async function fetchUnitsWithCaching({
  where,
  statsWhere,
  organizationId,
  limit,
  page,
}: {
  where: Prisma.UnitWhereInput;
  statsWhere: Prisma.UnitWhereInput;
  organizationId: string;
  limit: number;
  page: number;
}) {
  "use cache";
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });

  const [
    units,
    unitsCount,
    properties,
    statsUnitsCount,
    occupiedUnitsCount,
    totalRentAmount,
  ] = await Promise.all([
    prisma.unit.findMany({
      take: limit,
      skip: (page - 1) * limit,
      where,
      orderBy: { name: "asc" },
      include: {
        property: { select: { id: true, name: true, location: true } },
        tenancies: {
          where: getActiveTenancyWhereClause(),
          select: {
            id: true,
            tenant: { select: { id: true, name: true } },
          },
        },
        rentHistory: {
          where: { ...getActiveRentWhereClause() },
          take: 1,
          orderBy: { validFrom: "desc" },
          select: { id: true, amount: true, validFrom: true },
        },
      },
    }),
    prisma.unit.count({ where }),
    prisma.property.findMany({
      where: { organizationId },
      select: { id: true, name: true, location: true },
      orderBy: { name: "asc" },
    }),
    // Total units for stats
    prisma.unit.count({ where: statsWhere }),
    // Count occupied units (units with active tenancies)
    prisma.unit.count({
      where: {
        ...statsWhere,
        tenancies: { some: getActiveTenancyWhereClause() },
      },
    }),
    // Sum rent amounts for occupied units
    prisma.rent.aggregate({
      where: {
        unit: {
          ...statsWhere,
          tenancies: { some: getActiveTenancyWhereClause() },
        },
        ...getActiveRentWhereClause(),
      },
      _sum: {
        amount: true,
      },
    }),
  ]);

  return {
    units,
    unitsCount,
    properties,
    statsUnitsCount,
    occupiedUnitsCount,
    totalRentAmount: totalRentAmount._sum.amount || 0,
  };
}
