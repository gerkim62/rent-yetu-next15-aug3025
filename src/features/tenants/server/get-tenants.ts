import actionClient from "@/lib/safe-action";
import "server-only";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { Prisma } from "@prisma/client";
import { enrollToCaching } from "@/services/caching/utils";
import { getAccountBalances } from "@/shared/server/account-balance";
import { SearchQuerySchema } from "@/shared/schemas/search";
import z from "zod";
import { tenantFiltersSchema } from "../schemas/filters";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

const Schema = z.object({
  ...PaginationInputSchema.in.shape,
  ...SearchQuerySchema.shape,
  ...tenantFiltersSchema.shape,
});

export const getTenants = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        tenant: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { page, limit, q, withArrears }, ctx }) => {
    try {
      const {
        tenants,
        count,
        availableUnits,
        totalAdvancePayments,
        totalArrears,
      } = await fetchTenantsWithCaching({
        organizationId: ctx.organization.organizationId,
        page,
        limit,
        searchQuery: q,
      });

      const unitOptions = availableUnits.map((u) => ({
        id: u.id,
        label: `${u.name} - ${u.property.name}`,
      }));

      const filteredTenants =
        withArrears === "unspecified"
          ? tenants
          : withArrears === "true"
          ? tenants.filter((t) => t.balance < 0)
          : tenants.filter((t) => t.balance >= 0);

      return {
        success: true as const,
        message: "Tenants fetched successfully",
        logged: false as const,
        payload: filteredTenants,
        unitOptions,
        pagination: createPaginationMeta({ page, limit, total: count }),
        totalAdvancePayments,
        totalArrears,
      };
    } catch (error) {
      console.error("Error fetching tenants:", error);
      return {
        success: false as const,
        message: "Failed to fetch tenants",
        logged: false as const,
      };
    }
  });

export default getTenants;

async function fetchAvailableUnitsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });

  // Fetch unit options (units without an active tenancy) scoped to org
  const availableUnits = await prisma.unit.findMany({
    orderBy: { name: "asc" },
    where: {
      property: { organizationId },
      tenancies: { none: getActiveTenancyWhereClause() },
    },
    select: { id: true, name: true, property: { select: { name: true } } },
  });

  return availableUnits;
}

async function fetchTenantsWithCaching({
  organizationId,
  page,
  limit,
  searchQuery,
}: {
  organizationId: string;
  page: number;
  limit: number;
  searchQuery: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Tenant",
    orgId: organizationId,
  });

  const mandatoryWhereClause: Prisma.TenantWhereInput = {
    OR: [
      {
        tenancies: {
          some: {
            ...getActiveTenancyWhereClause(),
            unit: {
              property: { organizationId },
            },
          },
        },
      },
    ],
  };

  const or: Prisma.TenantWhereInput[] = [
    { name: { contains: searchQuery, mode: "insensitive" } },
    { email: { contains: searchQuery, mode: "insensitive" } },
    { phone: { contains: searchQuery, mode: "insensitive" } },
    {
      attributes: {
        some: {
          OR: [
            { value: { contains: searchQuery, mode: "insensitive" } },
            {
              attribute: {
                name: { contains: searchQuery, mode: "insensitive" },
              },
            },
          ],
        },
      },
    },
    {
      tenancies: {
        some: {
          unit: {
            OR: [
              { name: { contains: searchQuery, mode: "insensitive" } },
              {
                property: {
                  OR: [
                    { name: { contains: searchQuery, mode: "insensitive" } },
                    {
                      location: { contains: searchQuery, mode: "insensitive" },
                    },
                  ],
                },
              },
            ],
          },
        },
      },
    },
    {
      tenancies: {
        some: {
          transactions: {
            some: {
              OR: [
                { reference: { contains: searchQuery, mode: "insensitive" } },
                { description: { contains: searchQuery, mode: "insensitive" } },
              ],
            },
          },
        },
      },
    },
  ];

  if (!isNaN(Number(searchQuery))) {
    or.push({ id: Number(searchQuery) });
  }

  const whereSearchClause: Prisma.TenantWhereInput = { OR: or };

  const allTenancyIds = await prisma.tenancy.findMany({
    where: {
      unit: { property: { organizationId } },
    },
    select: { id: true },
  });

  const allBalancesPromise = getAccountBalances({
    tenancyIds: allTenancyIds.map((t) => t.id),
  });

  const [tenants, count] = await Promise.all([
    prisma.tenant.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { id: "desc" },
      where: {
        ...(searchQuery ? whereSearchClause : {}),
        AND: mandatoryWhereClause,
      },
      include: {
        tenancies: {
          where: getActiveTenancyWhereClause(),
          take: 1,
          orderBy: { id: "desc" },
          include: {
            unit: {
              select: {
                id: true,
                name: true,

                property: {
                  select: { id: true, name: true, location: true },
                },
              },
            },
            transactions: {
              orderBy: { paidAt: "desc" },
              take: 1,
              where: {
                type: "REAL",
              },
            },
          },
        },
      },
    }),
    prisma.tenant.count({ where: mandatoryWhereClause }),
  ]);

  // Collect tenancy IDs for batching
  const tenantTenancyIds = tenants
    .map((t) => t.tenancies[0]?.id)
    .filter((id): id is number => id !== undefined);

  const [tenantBalances, allBalances] = await Promise.all([
    getAccountBalances({ tenancyIds: tenantTenancyIds }),
    allBalancesPromise,
  ]);

  const enrichedTenants = tenants.map((tenant) => {
    const tenancyId = tenant.tenancies[0]?.id;
    const balance = tenancyId ? tenantBalances[tenancyId] : null;
    return {
      ...tenant,
      ...(balance || {
        balance: 0,
        totalPaid: 0,
        totalDue: 0,
        activeRent: null,
      }),
    };
  });

  const allBalancesArray = Object.values(allBalances);

  const totalOverpaid = allBalancesArray
    .filter((b) => b.balance > 0)
    .reduce((sum, b) => sum + Math.abs(b.balance), 0);
  const totalOutstanding = allBalancesArray
    .filter((b) => b.balance < 0)
    .reduce((sum, b) => sum + Math.abs(b.balance), 0);

  // Fetch unit options (units without an active tenancy) scoped to org
  const availableUnits = await fetchAvailableUnitsWithCaching({
    organizationId,
  });

  return {
    tenants: enrichedTenants,
    count,
    availableUnits,
    totalArrears: totalOutstanding,
    totalAdvancePayments: totalOverpaid,
  };
}
