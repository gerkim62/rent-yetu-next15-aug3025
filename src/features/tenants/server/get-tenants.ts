import actionClient from "@/lib/safe-action";
import "server-only";
import { PaginationInputSchema } from "@/features/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/features/shared/utils/pagination";
import { Prisma } from "@/prisma.gen/client";
import { enrollToCaching } from "@/services/caching/utils";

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
      const { tenants, total, paidByTenancy, availableUnits } =
        await fetchTenantsWithCaching({
          organizationId: ctx.organization.organizationId,
          page,
          limit,
        });

      const monthsElapsed = (start: Date) => {
        const s = new Date(start);
        const n = new Date();
        return (
          (n.getFullYear() - s.getFullYear()) * 12 +
          (n.getMonth() - s.getMonth()) +
          1
        );
      };

      // Attach computed balance info to the tenancy (create new object)
      const enrichedTenants = tenants.map((tenant) => {
        const tenancy = tenant.tenancies[0];
        if (tenancy) {
          const rentAmount = tenancy.unit.rentHistory[0]?.amount ?? 0;
          const months = monthsElapsed(new Date(tenancy.assignedAt));
          const due = rentAmount * Math.max(0, months);
          const paid = paidByTenancy.get(tenancy.id) ?? 0;
          const balance = +(due - paid).toFixed(2);
          return {
            ...tenant,
            tenancies: [
              {
                ...tenancy,
                computed: { rentAmount, months, due, paid, balance },
              },
            ],
          };
        }
        return tenant;
      });

      const unitOptions = availableUnits.map((u) => ({
        id: u.id,
        label: `${u.name} - ${u.property.name}`,
      }));

      return {
        success: true as const,
        message: "Tenants fetched successfully",
        logged: false as const,
        payload: enrichedTenants,
        unitOptions,
        pagination: createPaginationMeta({ page, limit, total }),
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

  const [tenants, total] = await Promise.all([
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
                rentHistory: {
                  take: 1,
                  orderBy: { createdAt: "desc" },
                  where: { validUntil: null },
                  select: {
                    id: true,
                    amount: true,
                    createdAt: true,
                  },
                },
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

  // Collect active tenancy ids for balance calculation
  const activeTenancyIds = tenants
    .map((t) => t.tenancies[0]?.id)
    .filter((id): id is number => typeof id === "number");

  let paidByTenancy = new Map<number, number>();
  if (activeTenancyIds.length) {
    const groups = await prisma.transaction.groupBy({
      by: ["tenancyId"],
      where: { tenancyId: { in: activeTenancyIds } },
      _sum: { amount: true },
    });
    paidByTenancy = new Map(
      groups.map((g) => [g.tenancyId, Number(g._sum.amount ?? 0)])
    );
  }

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
    tenants,
    total,
    paidByTenancy,
    availableUnits,
  };
}
