import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { TransactionType, Prisma } from "@prisma/client";
import { getDiscountsSchema } from "../schemas/get-discounts";

export const getDiscountsGrouped = actionClient
  .inputSchema(getDiscountsSchema)
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(
    async ({ parsedInput: { page, limit, q: search, propertyId }, ctx }) => {
      if (!ctx.permitted || !ctx.organization?.organizationId) {
        after(async () => {
          await logActivity({
            action: "Tried to access grouped discounts without permission",
            status: "UNAUTHORIZED",
            entityType: "Transaction",
            metadata: ctx,
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
        return {
          success: false,
          message: "You do not have permission to view discounts.",
          logged: true,
        } as const;
      }

      try {
        const { groupedDiscounts, totalTenants } =
          await fetchGroupedDiscountsWithCaching({
            organizationId: ctx.organization.organizationId,
            page,
            limit,
            search: search.trim(),
            propertyId,
          });

        return {
          success: true,
          message: "Grouped discounts fetched successfully",
          logged: false,
          payload: groupedDiscounts,
          pagination: {
            page,
            limit,
            total: totalTenants,
            totalPages: Math.ceil(totalTenants / limit),
            hasNext: page * limit < totalTenants,
            hasPrev: page > 1,
          },
        } as const;
      } catch (error) {
        console.error("Error fetching grouped discounts:", error);
        after(async () => {
          await logActivity({
            action:
              "Unable to retrieve grouped discounts due to a system error",
            status: "FAILED",
            entityType: "Transaction",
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
          message: "Failed to fetch grouped discounts",
          logged: true,
        } as const;
      }
    }
  );

async function fetchGroupedDiscountsWithCaching({
  organizationId,
  page,
  limit,
  search,
  propertyId,
}: {
  organizationId: string;
  page: number;
  limit: number;
  search: string;
  propertyId: number | undefined;
}) {
  "use cache";
  enrollToCaching({
    model: "Transaction",
    orgId: organizationId,
  });

  const searchConditions: Prisma.TenancyWhereInput[] = [];
  if (search) {
    searchConditions.push(
      { tenant: { name: { contains: search, mode: "insensitive" } } },
      { tenant: { email: { contains: search, mode: "insensitive" } } },
      { unit: { name: { contains: search, mode: "insensitive" } } },
      {
        unit: { property: { name: { contains: search, mode: "insensitive" } } },
      }
    );
  }

  const baseWhere: Prisma.TenancyWhereInput = {
    unit: {
      property: {
        organizationId,
        ...(propertyId ? { id: propertyId } : {}),
      },
    },
    transactions: {
      some: {
        type: TransactionType.VIRTUAL,
      },
    },
  };

  // Get tenancies with discounts
  const [tenancies, totalTenants] = await Promise.all([
    prisma.tenancy.findMany({
      take: limit,
      skip: (page - 1) * limit,
      where: {
        ...baseWhere,
        ...(searchConditions.length > 0 && { OR: searchConditions }),
      },
      select: {
        id: true,
        tenant: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        unit: {
          select: {
            id: true,
            name: true,
            property: {
              select: {
                id: true,
                name: true,
                location: true,
              },
            },
          },
        },
        transactions: {
          where: {
            type: TransactionType.VIRTUAL,
          },
          orderBy: {
            paidAt: "desc",
          },
          select: {
            id: true,
            amount: true,
            paidAt: true,
            method: true,
            description: true,
            reference: true,
            type: true,
          },
        },
      },
      orderBy: {
        tenant: {
          name: "asc",
        },
      },
    }),
    prisma.tenancy.count({
      where: {
        ...baseWhere,
        ...(searchConditions.length > 0 && { OR: searchConditions }),
      },
    }),
  ]);

  // Transform into grouped format with totals
  const groupedDiscounts = tenancies.map((tenancy) => {
    const totalDiscount = tenancy.transactions.reduce(
      (sum, t) => sum + t.amount,
      0
    );

    return {
      tenancyId: tenancy.id,
      tenant: tenancy.tenant,
      unit: tenancy.unit,
      discounts: tenancy.transactions,
      totalDiscount,
      discountCount: tenancy.transactions.length,
    };
  });

  return {
    groupedDiscounts,
    totalTenants,
  };
}

export default getDiscountsGrouped;
