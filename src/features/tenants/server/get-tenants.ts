import actionClient from "@/lib/safe-action";
import "server-only";
import { PaginationInputSchema } from "@/features/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/features/shared/utils/pagination";
import { Prisma } from "@/prisma.gen/client";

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
        success: false,
        message: "You do not have permission to view tenants.",
        logged: true,
      } as const;
    }

    // Scope to organization by requiring tenants with an active tenancy in any property of the org
    // Also include tenants without an active tenancy, but still only those who ever had a tenancy under the org
    const whereClause: Prisma.TenantWhereInput = {
      OR: [
        {
          tenancies: {
            some: {
              removedAt: null,
              unit: {
                property: { organizationId: ctx.organization.organizationId },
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

    after(() => {
      logActivity({
        action: "Accessed tenants",
        status: "SUCCEEDED",
        entityType: "Tenant",
        metadata: ctx,
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    return {
      success: true,
      message: "Tenants fetched successfully",
      logged: true,
      payload: tenants,
      pagination: createPaginationMeta({ page, limit, total }),
    } as const;
  });

export default getTenants;
