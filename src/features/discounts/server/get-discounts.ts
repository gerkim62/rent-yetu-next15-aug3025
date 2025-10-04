import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { TransactionType, Prisma } from "@prisma/client";
import { getDiscountsSchema } from "../schemas/get-discounts";

export const getDiscounts = actionClient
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
            action: "Tried to access discounts without permission",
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
        const { discounts, totalDiscounts } = await fetchDiscountsWithCaching({
          organizationId: ctx.organization.organizationId,
          page,
          limit,
          search: search.trim(),
          propertyId,
        });

        return {
          success: true,
          message: "Discounts fetched successfully",
          logged: false,
          payload: discounts,
          pagination: {
            page,
            limit,
            total: totalDiscounts,
            totalPages: Math.ceil(totalDiscounts / limit),
            hasNext: page * limit < totalDiscounts,
            hasPrev: page > 1,
          },
        } as const;
      } catch (error) {
        console.error("Error fetching discounts:", error);
        after(async () => {
          await logActivity({
            action: "Failed to retrieve discounts list due to database error",
            status: "FAILED",
            entityType: "Transaction",
            metadata: {
              ...ctx,
              filters: { page, limit, search, propertyId },
              error: error instanceof Error ? error.message : String(error),
            },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
        return {
          success: false,
          message: "Failed to fetch discounts",
          logged: true,
        } as const;
      }
    }
  );

async function fetchDiscountsWithCaching({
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

  const searchConditions: Prisma.TransactionWhereInput[] = [];
  if (search) {
    searchConditions.push(
      { description: { contains: search, mode: "insensitive" } },
      {
        tenancy: {
          tenant: { name: { contains: search, mode: "insensitive" } },
        },
      },
      {
        tenancy: { unit: { name: { contains: search, mode: "insensitive" } } },
      },
      {
        tenancy: {
          unit: {
            property: { name: { contains: search, mode: "insensitive" } },
          },
        },
      }
    );
  }
  if (search && !isNaN(parseFloat(search))) {
    searchConditions.push({ amount: { equals: parseFloat(search) } });
  }

  const baseWhere: Prisma.TransactionWhereInput = {
    tenancy: {
      unit: {
        property: {
          organizationId,
          ...(propertyId ? { id: propertyId } : {}),
        },
      },
    },
    type: TransactionType.VIRTUAL,
  };

  const [discounts, totalDiscounts] = await Promise.all([
    prisma.transaction.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { paidAt: "desc" },
      where: {
        ...baseWhere,
        ...(searchConditions.length > 0 && { OR: searchConditions }),
      },
      include: {
        tenancy: {
          select: {
            id: true,
            tenant: {
              select: { id: true, name: true, email: true, phone: true },
            },
            unit: {
              select: {
                id: true,
                name: true,
                property: {
                  select: { id: true, name: true, location: true },
                },
              },
            },
          },
        },
      },
    }),
    prisma.transaction.count({
      where: {
        ...baseWhere,
        ...(searchConditions.length > 0 && { OR: searchConditions }),
      },
    }),
  ]);

  return {
    discounts,
    totalDiscounts,
  };
}

export default getDiscounts;
