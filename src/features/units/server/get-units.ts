import actionClient from "@/lib/safe-action";
import "server-only";
import { unitsFilterSchema } from "../schemas/filters";
import { PaginationInputSchema } from "@/features/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/features/shared/utils/pagination";
import type { UnitWhereInput } from "@/prisma.gen/models";
import { enrollToCaching } from "@/services/caching/utils";

export const getUnits = actionClient
  .inputSchema(unitsFilterSchema.extend(PaginationInputSchema.in.shape))
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(
    async ({ parsedInput: { property, search, status, limit, page }, ctx }) => {
      if (!ctx.permitted || !ctx.organization?.organizationId) {
        after(async () => {
          await logActivity({
            action: "Tried to access units without permission",
            status: "UNAUTHORIZED",
            entityType: "Unit",
            metadata: ctx,
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
        return {
          success: false,
          message: "You do not have permission to view units.",
          logged: true,
        };
      }

      // Build filters
      const trimmedSearch = (search || "").trim();
      const andFilters: UnitWhereInput[] = [];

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
          andFilters.push({ tenancies: { some: { removedAt: null } } });
        } else if (status === "vacant") {
          andFilters.push({ tenancies: { none: { removedAt: null } } });
        }
      }

      // Search across unit name, property name/location, tenant name
      if (trimmedSearch) {
        andFilters.push({
          OR: [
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
          ],
        });
      }

      const where: UnitWhereInput = andFilters.length
        ? { AND: andFilters }
        : {};

      try {
        // Fetch units and related count plus property options for filters/UI
        const { units, unitsCount, properties } = await fetchUnitsWithCaching({
          where,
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
        };
      } catch (error) {
        console.error("Error fetching units:", error);
        after(async () => {
          await logActivity({
            action: "Unable to retrieve units due to a system error",
            status: "FAILED",
            entityType: "Unit",
            metadata: {
              ...ctx,
              error: JSON.stringify(error),
            },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
        return {
          success: false,
          message: "Failed to fetch units",
          logged: true,
        };
      }
    }
  );

export default getUnits;

async function fetchUnitsWithCaching({
  where,
  organizationId,
  limit,
  page,
}: {
  where: UnitWhereInput;
  organizationId: string;
  limit: number;
  page: number;
}) {
  "use cache";
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });

  const [units, unitsCount, properties] = await Promise.all([
    prisma.unit.findMany({
      take: limit,
      skip: (page - 1) * limit,
      where,
      orderBy: { name: "asc" },
      include: {
        property: { select: { id: true, name: true, location: true } },
        tenancies: {
          where: { removedAt: null },
          select: {
            id: true,
            tenant: { select: { id: true, name: true } },
          },
        },
        rentHistory: {
          where: { validUntil: null },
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
  ]);

  return {
    units,
    unitsCount,
    properties,
  };
}
