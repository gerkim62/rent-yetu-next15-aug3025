import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { zonedEndOfMonth, zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import "server-only";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

export const getProperties = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    try {
      const now = new Date();
      const properties = await fetchPropertiesWithCaching({
        now,
        organizationId: ctx.organization.organizationId,
      });
      // Transform into UI-ready format
      const formatted = properties.map((p) => {
        const totalUnits = p._count.units;
        const activeTenancies = p.units.reduce(
          (sum, u) => sum + u.tenancies.length,
          0
        );
        const monthlyRevenue = p.units.reduce((sum, u) => {
          let unitRevenue = 0;
          for (const tenancy of u.tenancies) {
            for (const transaction of tenancy.rentPayments) {
              unitRevenue += transaction.amount;
            }
          }
          return sum + unitRevenue;
        }, 0);

        return {
          id: p.id,
          name: p.name,
          location: p.location,
          createdAt: p.createdAt,
          totalUnits,
          activeTenancies,
          monthlyRevenue,
        };
      });

      return {
        success: true,
        message: "Properties fetched successfully.",
        payload: formatted,
        pagination: false,
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching properties:", error);
      return {
        success: false,
        message: "Failed to fetch properties",
        logged: false,
      };
    }
  });

async function fetchPropertiesWithCaching({
  organizationId,
  now,
}: {
  organizationId: string;
  now: Date;
}) {
  "use cache";
  enrollToCaching({
    model: "Property",
    orgId: organizationId,
  });
  return prisma.property.findMany({
    where: {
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
              rentPayments: {
                where: {
                  paidAt: {
                    gte: zonedStartOfMonth(now, LOCAL_TIMEZONE),
                    lte: zonedEndOfMonth(now, LOCAL_TIMEZONE),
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
