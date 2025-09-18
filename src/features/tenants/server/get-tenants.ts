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

export const getTenants = actionClient
  .inputSchema(PaginationInputSchema)
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ parsedInput: { page, limit }, ctx }) => {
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
      });

      console.log(tenants);

      const unitOptions = availableUnits.map((u) => ({
        id: u.id,
        label: `${u.name} - ${u.property.name}`,
      }));

      return {
        success: true as const,
        message: "Tenants fetched successfully",
        logged: false as const,
        payload: tenants,
        unitOptions,
        pagination: createPaginationMeta({ page, limit, total: count }),
        totalAdvancePayments,
        totalArrears,
      };
    } catch (error) {
      console.error("Error fetching tenants:", error);
      after(async () => {
        await logActivity({
          action: "Unable to retrieve tenants due to a system error",
          status: "FAILED",
          entityType: "Tenant",
          metadata: {
            ...ctx,
            error: JSON.stringify(error),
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
}: {
  organizationId: string;
  page: number;
  limit: number;
}) {
  "use cache";
  enrollToCaching({
    model: "Tenant",
    orgId: organizationId,
  });

  const whereClause: Prisma.TenantWhereInput = {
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
      where: whereClause,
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
    prisma.tenant.count({ where: whereClause }),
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
