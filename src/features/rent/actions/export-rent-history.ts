"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";

const exportRentHistorySchema = z.object({
  unitId: z.number(),
});

async function fetchRentHistoryWithCaching({
  unitId,
  organizationId,
}: {
  unitId: number;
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

  return await prisma.rent.findMany({
    where: {
      unitId,
      unit: {
        property: {
          organizationId,
        },
      },
    },
    select: {
      id: true,
      amount: true,
      validFrom: true,
      validUntil: true,
      createdAt: true,
      updatedAt: true,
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
    },
    orderBy: { validFrom: "desc" },
  });
}

export const exportRentHistory = actionClient
  .use(
    authorize({
      rent: ["read"],
    })
  )
  .inputSchema(exportRentHistorySchema)
  .action(async ({ parsedInput: { unitId }, ctx }) => {
    const rents = await fetchRentHistoryWithCaching({
      unitId,
      organizationId: ctx.organization.organizationId,
    });

    if (rents.length === 0) {
      return {
        success: false,
        message: "No rent history found for this unit",
        logged: false,
      };
    }

    // Get unit from first rent (we know array is not empty)
    const unit = rents[0]?.unit;
    if (!unit) {
      return {
        success: false,
        message: "Invalid rent data",
        logged: false,
      };
    }

    // Transform into export format
    const formatted = rents.map((rent, index) => {
      const now = new Date();
      const validFrom = new Date(rent.validFrom);
      const validUntil = rent.validUntil ? new Date(rent.validUntil) : null;

      const isFuture = validFrom > now;
      const isExpired = validUntil ? validUntil < now : false;
      const isActive = !isFuture && !isExpired;

      let status = "Past";
      if (isActive) status = "Active";
      if (isFuture) status = "Scheduled";

      return {
        "Rent ID": rent.id,
        "Unit ID": unit.id,
        "Unit Name": unit.name,
        "Property ID": unit.property.id,
        "Property Name": unit.property.name,
        "Property Location": unit.property.location,
        "Amount (Ksh)": rent.amount.toFixed(2),
        "Valid From": new Date(rent.validFrom).toISOString().split("T")[0],
        "Valid Until": rent.validUntil
          ? new Date(rent.validUntil).toISOString().split("T")[0]
          : "Ongoing",
        Status: status,
        "Entry Number": rents.length - index,
        "Created At": new Date(rent.createdAt).toISOString().split("T")[0],
        "Updated At": new Date(rent.updatedAt).toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: `Rent history for ${unit.name} exported successfully`,
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
