import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { PaymentType, Prisma } from "@prisma/client";
import { getDiscountsSchema } from "../schemas/get-discounts";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

export const getDiscountsGrouped = actionClient
  .inputSchema(getDiscountsSchema)
  .use(
    authorize(
      {
        discount: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(
    async ({
      parsedInput: { page, limit, q: search, propertyId, tenantStatus },
      ctx,
    }) => {
      try {
        const { groupedDiscounts, totalTenants } =
          await fetchGroupedDiscountsWithCaching({
            organizationId: ctx.organization.organizationId,
            page,
            limit,
            search: search.trim(),
            propertyId,
            tenantStatus,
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
        return {
          success: false,
          message: "Failed to fetch grouped discounts",
          logged: false,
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
  tenantStatus,
}: {
  organizationId: string;
  page: number;
  limit: number;
  search: string;
  propertyId: number | undefined;
  tenantStatus: string;
}) {
  "use cache";
  enrollToCaching({
    model: "RentPayment",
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
    ...(tenantStatus === "active"
      ? getActiveTenancyWhereClause()
      : tenantStatus === "inactive"
        ? { NOT: getActiveTenancyWhereClause() }
        : {}),
  };

  // Get all tenancies (including those without discounts)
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
        rentPayments: {
          where: {
            type: PaymentType.VIRTUAL,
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
    const totalDiscount = tenancy.rentPayments.reduce(
      (sum, t) => sum + t.amount,
      0
    );

    return {
      tenancyId: tenancy.id,
      tenant: tenancy.tenant,
      unit: tenancy.unit,
      discounts: tenancy.rentPayments,
      totalDiscount,
      discountCount: tenancy.rentPayments.length,
    };
  });

  return {
    groupedDiscounts,
    totalTenants,
  };
}

export default getDiscountsGrouped;
