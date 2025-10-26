"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { zonedEndOfMonth, zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

async function fetchPropertiesWithCaching({
  organizationId,
  now,
}: {
  organizationId: string;
  now: Date;
}) {
  "use cache";
  enrollToCaching([
    {
      model: "Property",
      orgId: organizationId,
    },
  ]);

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
            where: getActiveTenancyWhereClause(now),
            select: {
              id: true,
              transactions: {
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

export const exportProperties = actionClient
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ ctx }) => {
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
          for (const transaction of tenancy.transactions) {
            unitRevenue += transaction.amount;
          }
        }
        return sum + unitRevenue;
      }, 0);

      const occupancyRate =
        totalUnits > 0 ? Math.round((activeTenancies / totalUnits) * 100) : 0;

      return {
        "Property ID": p.id,
        "Property Name": p.name,
        Location: p.location,
        "Total Units": totalUnits,
        "Occupied Units": activeTenancies,
        "Vacant Units": totalUnits - activeTenancies,
        "Occupancy Rate": `${occupancyRate}%`,
        "Monthly Revenue (Ksh)": monthlyRevenue.toFixed(2),
        "Created At": p.createdAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Properties exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
