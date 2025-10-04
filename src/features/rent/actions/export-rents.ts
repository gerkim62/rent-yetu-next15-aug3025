"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { getActiveRentWhereClause } from "@/shared/utils/db";

async function fetchRentsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Rent",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Property",
    orgId: organizationId,
  });

  return await prisma.unit.findMany({
    where: {
      property: {
        organizationId,
      },
    },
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
      rentHistory: {
        where: {
          ...getActiveRentWhereClause(),
        },
        take: 1,
        orderBy: { validFrom: "desc" },
        select: {
          id: true,
          amount: true,
          validFrom: true,
          validUntil: true,
          createdAt: true,
        },
      },
      createdAt: true,
    },
    orderBy: [{ property: { name: "asc" } }, { name: "asc" }],
  });
}

export const exportRents = actionClient
  .use(
    authorize({
      rent: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const units = await fetchRentsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into export format
    const formatted = units.map((unit) => {
      const currentRent = unit.rentHistory[0];

      return {
        "Unit ID": unit.id,
        "Unit Name": unit.name,
        "Property ID": unit.property.id,
        "Property Name": unit.property.name,
        "Property Location": unit.property.location,
        "Current Rent (Ksh)": currentRent?.amount.toFixed(2) || "0.00",
        "Effective Since": currentRent?.validFrom
          ? new Date(currentRent.validFrom).toISOString().split("T")[0]
          : "-",
        "Valid Until": currentRent?.validUntil
          ? new Date(currentRent.validUntil).toISOString().split("T")[0]
          : "Ongoing",
        "Rent Status": currentRent ? "Active" : "No Active Rent",
        "Unit Created At": new Date(unit.createdAt)
          .toISOString()
          .split("T")[0],
      };
    });

    return {
      success: true,
      message: "Rents exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
