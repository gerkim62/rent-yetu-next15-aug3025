import actionClient from "@/lib/safe-action";
import "server-only";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { Prisma } from "@prisma/client";
import { enrollToCaching } from "@/services/caching/utils";
import { getAccountBalances } from "./get-account-balance";
import { SearchQuerySchema } from "@/shared/schemas/search";
import z from "zod";
import { tenantFiltersSchema } from "../schemas/filters";

const Schema = z.object({
  ...PaginationInputSchema.in.shape,
  ...SearchQuerySchema.shape,
  ...tenantFiltersSchema.shape,
});

export const getTenants = actionClient
  .inputSchema(Schema)
  .use(
    authorize({
      tenant: ["read"],
    })
  )
  .action(async ({ parsedInput: { page, limit, q, withArrears }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access tenants without permission",
          status: "UNAUTHORIZED",
          entityType: "Tenant",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: "You do not have permission to view tenants.",
        logged: true as const,
      };
    }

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

      console.log(tenants);

      const unitOptions = availableUnits.map((u) => ({
        id: u.id,
        label: `${u.name} - ${u.property.name}`,
      }));

      console.log("withArrears", withArrears);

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
      after(async () => {
        await logActivity({
          action: "Failed to retrieve tenants list due to database error",
          status: "FAILED",
          entityType: "Tenant",
          metadata: {
            filters: { page, limit, q, withArrears },
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: "Failed to fetch tenants",
        logged: true as const,
      };
    }
  });

export default getTenants;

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
            removedAt: null,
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

  console.log(JSON.stringify(searchQuery, null, 2));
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
          where: { removedAt: null },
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
            transactions: { orderBy: { paidAt: "desc" }, take: 1 },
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
  const availableUnits = await prisma.unit.findMany({
    orderBy: { name: "asc" },
    where: {
      property: { organizationId },
      tenancies: { none: { removedAt: null } },
    },
    select: { id: true, name: true, property: { select: { name: true } } },
  });

  return {
    tenants: enrichedTenants,
    count,
    availableUnits,
    totalArrears: totalOutstanding,
    totalAdvancePayments: totalOverpaid,
  };
}
