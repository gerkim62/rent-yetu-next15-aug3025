"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { getActiveRentWhereClause, getActiveTenancyWhereClause } from "@/shared/utils/db";

async function fetchUnitsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([{
    model: "Unit",
    orgId: organizationId,
  }]);

  return prisma.unit.findMany({
    where: {
      property: {
        organizationId,
      },
    },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
      property: {
        select: {
          id: true,
          name: true,
          location: true,
        },
      },
      rentHistory: {
        where: getActiveRentWhereClause(),
        orderBy: {
          validFrom: "desc",
        },
        take: 1,
        select: {
          amount: true,
        },
      },
      tenancies: {
        where: getActiveTenancyWhereClause(),
        select: {
          assignedAt: true,
          tenant: {
            select: {
              name: true,
              phone: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: [
      {
        property: {
          name: "asc",
        },
      },
      {
        name: "asc",
      },
    ],
  });
}

export const exportUnits = actionClient
  .use(
    authorize({
      unit: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const units = await fetchUnitsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into UI-ready format
    const formatted = units.map((unit) => {
      const activeTenancy = unit.tenancies[0];
      const currentRent = unit.rentHistory[0]?.amount ?? 0;

      return {
        "Unit ID": unit.id,
        "Unit Name": unit.name,
        "Property Name": unit.property.name,
        "Property Location": unit.property.location,
        "Current Rent (Ksh)": currentRent.toFixed(2),
        "Occupancy Status": activeTenancy ? "Occupied" : "Vacant",
        "Tenant Name": activeTenancy?.tenant.name ?? "",
        "Tenant Phone": activeTenancy?.tenant.phone ?? "",
        "Tenant Email": activeTenancy?.tenant.email ?? "",
        "Tenancy Start Date": activeTenancy?.assignedAt
          ? activeTenancy.assignedAt.toISOString().split("T")[0]
          : "",
        "Created At": unit.createdAt.toISOString().split("T")[0],
        "Updated At": unit.updatedAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Units exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
