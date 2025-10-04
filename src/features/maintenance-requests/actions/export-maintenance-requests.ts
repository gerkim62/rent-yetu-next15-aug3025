"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

async function fetchMaintenanceRequestsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([{
    model: "MaintenanceRequest",
    orgId: organizationId,
  }]);

  return await prisma.maintenanceRequest.findMany({
    where: {
      organizationId,
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      cost: true,
      createdAt: true,
      updatedAt: true,
      affectedProperties: {
        select: {
          id: true,
          name: true,
        },
      },
      affectedUnits: {
        select: {
          id: true,
          name: true,
          property: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export const exportMaintenanceRequests = actionClient
  .use(
    authorize({
      maintenance: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const maintenanceRequests = await fetchMaintenanceRequestsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into UI-ready format
    const formatted = maintenanceRequests.map((request) => {
      const affectedPropertiesNames = request.affectedProperties
        .map((p) => p.name)
        .join(", ");

      const affectedUnitsNames = request.affectedUnits
        .map((u) => `${u.property.name} - ${u.name}`)
        .join(", ");

      return {
        "Request ID": request.id,
        Title: request.title,
        Description: request.description,
        Status: String(request.status).replaceAll("_", " "),
        "Cost (Ksh)": request.cost ? request.cost.toFixed(2) : "",
        "Affected Properties": affectedPropertiesNames || "None",
        "Affected Units": affectedUnitsNames || "None",
        "Created At": request.createdAt.toISOString().split("T")[0],
        "Updated At": request.updatedAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Maintenance requests exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
