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
import { removedTenantFiltersSchema } from "../schemas/filters";
import { getRemovedTenancyWhereClause } from "@/shared/utils/db";

const Schema = z.object({
  ...PaginationInputSchema.in.shape,
  ...SearchQuerySchema.shape,
  ...removedTenantFiltersSchema.shape,
});

export const getRemovedTenants = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        tenant: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { page, limit, q }, ctx }) => {
    try {
      const { tenants, count, totalAdvancePayments, totalArrears } =
        await fetchRemovedTenantsWithCaching({
          organizationId: ctx.organization.organizationId,
          page,
          limit,
          searchQuery: q,
        });

      return {
        success: true as const,
        message: "Removed tenants fetched successfully",
        logged: false as const,
        payload: tenants,
        pagination: createPaginationMeta({ page, limit, total: count }),
        totalAdvancePayments,
        totalArrears,
      };
    } catch (error) {
      console.error("Error fetching removed tenants:", error);
      return {
        success: false as const,
        message: "Failed to fetch removed tenants",
        logged: false as const,
      };
    }
  });

export default getRemovedTenants;

async function fetchRemovedTenantsWithCaching({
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
            ...getRemovedTenancyWhereClause(),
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
          rentPayments: {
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
      ...getRemovedTenancyWhereClause(),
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
          where: getRemovedTenancyWhereClause(),
          take: 1,
          orderBy: { removedAt: "desc" },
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
            rentPayments: { orderBy: { paidAt: "desc" }, take: 1 },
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

  return {
    tenants: enrichedTenants,
    count,
    totalArrears: totalOutstanding,
    totalAdvancePayments: totalOverpaid,
  };
}
