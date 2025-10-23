import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { zonedEndOfMonth, zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import "server-only";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { z } from "zod";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";
import { getAccountBalances } from "@/shared/server/account-balance";

const getPropertySchema = z.object({
  id: z.number().int().positive(),
});

type PropertyWithDetails = {
  id: number;
  name: string;
  location: string;
  createdAt: Date;
  _count: {
    units: number;
  };
  units: {
    id: number;
    tenancies: {
      id: number;
      transactions: {
        amount: number;
      }[];
    }[];
  }[];
};

export const getProperty = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(getPropertySchema)
  .action(async ({ parsedInput, ctx }) => {
    try {
      const property = await fetchPropertyWithCaching({
        id: parsedInput.id,
        organizationId: ctx.organization.organizationId,
      });

      if (!property) {
        return {
          success: false,
          message: "Property not found",
          logged: false,
        };
      }

      // Get all tenancy IDs for this property
      const tenancyIds = property.units.flatMap((unit) =>
        unit.tenancies.map((tenancy) => tenancy.id)
      );

      // Calculate arrears and advance payments
      const balances = await getAccountBalances({ tenancyIds });
      const balanceValues = Object.values(balances);

      const totalArrears = balanceValues
        .filter((b) => b.balance < 0)
        .reduce((sum, b) => sum + Math.abs(b.balance), 0);

      const totalAdvancePayments = balanceValues
        .filter((b) => b.balance > 0)
        .reduce((sum, b) => sum + Math.abs(b.balance), 0);

      // Transform into UI-ready format
      const totalUnits = property._count.units;
      const activeTenancies = property.units.reduce(
        (sum: number, u) => sum + u.tenancies.length,
        0
      );
      const monthlyRevenue = property.units.reduce((sum: number, u) => {
        let unitRevenue = 0;
        for (const tenancy of u.tenancies) {
          for (const transaction of tenancy.transactions) {
            unitRevenue += transaction.amount;
          }
        }
        return sum + unitRevenue;
      }, 0);

      // Calculate expected monthly rent from occupied units
      const expectedMonthlyRent = balanceValues
        .filter((b) => b.activeRent !== null)
        .reduce((sum, b) => sum + Number(b.activeRent?.amount || 0), 0);

      const formatted = {
        id: property.id,
        name: property.name,
        location: property.location,
        createdAt: property.createdAt,
        totalUnits,
        activeTenancies,
        monthlyRevenue,
        totalArrears,
        totalAdvancePayments,
        expectedMonthlyRent,
      };

      return {
        success: true,
        message: "Property fetched successfully.",
        payload: formatted,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching property:", error);
      return {
        success: false,
        message: "Failed to fetch property",
        logged: false,
      };
    }
  });

async function fetchPropertyWithCaching({
  id,
  organizationId,
}: {
  id: number;
  organizationId: string;
}): Promise<PropertyWithDetails | null> {
  "use cache";
  enrollToCaching({
    model: "Property",
    id,
    orgId: organizationId,
  });
  return prisma.property.findUnique({
    where: {
      id,
      organizationId,
    },
    select: {
      id: true,
      name: true,
      location: true,
      createdAt: true,
      _count: {
        select: {
          units: true,
        },
      },
      units: {
        select: {
          id: true,
          tenancies: {
            where: getActiveTenancyWhereClause(),
            select: {
              id: true,
              transactions: {
                where: {
                  paidAt: {
                    gte: zonedStartOfMonth(new Date(), LOCAL_TIMEZONE),
                    lte: zonedEndOfMonth(new Date(), LOCAL_TIMEZONE),
                  },
                },
                select: {
                  amount: true,
                },
              },
            },
          },
        },
      },
    },
  });
}
