import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { after } from "next/server";
import "server-only";
import { Prisma } from "@prisma/client";
import { createPaginationMeta } from "@/shared/utils/pagination";
import {
  getMaintenanceRequestsSchema,
  type GetMaintenanceRequestsOutput,
} from "../schemas/get-maintenance-requests";

type MaintenanceRequestWithRelations = Prisma.MaintenanceRequestGetPayload<{
  include: {
    affectedProperties: {
      select: {
        id: true;
        name: true;
      };
    };
    affectedUnits: {
      select: {
        id: true;
        name: true;
        property: {
          select: {
            id: true;
            name: true;
          };
        };
      };
    };
  };
}>;

export const getMaintenanceRequests = actionClient
  .inputSchema(getMaintenanceRequestsSchema)
  .use(
    authorize({
      maintenance: ["read"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to access maintenance requests without permission",
          status: "UNAUTHORIZED",
          entityType: "MaintenanceRequest",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view maintenance requests.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action:
            "Tried to access maintenance requests without active organization",
          status: "UNAUTHORIZED",
          entityType: "MaintenanceRequest",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to fetch maintenance requests.",
        logged: true,
      };
    }

    try {
      const { maintenanceRequests, count } =
        await fetchMaintenanceRequestsWithCaching({
          organizationId: ctx.organization.organizationId,
          filters: parsedInput,
        });

      return {
        success: true,
        message: "Maintenance requests fetched successfully.",
        payload: { maintenanceRequests },
        pagination: createPaginationMeta({
          page: parsedInput.page,
          limit: parsedInput.limit,
          total: count,
        }),
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching maintenance requests:", error);
      after(() => {
        logActivity({
          action:
            "Unable to retrieve maintenance requests due to a system error",
          status: "FAILED",
          entityType: "MaintenanceRequest",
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
        message: "Failed to fetch maintenance requests",
        logged: true,
      };
    }
  });

async function fetchMaintenanceRequestsWithCaching({
  organizationId,
  filters,
}: {
  organizationId: string;
  filters: GetMaintenanceRequestsOutput;
}): Promise<{
  maintenanceRequests: MaintenanceRequestWithRelations[];
  count: number;
}> {
  "use cache";
  enrollToCaching({
    model: "MaintenanceRequest",
    orgId: organizationId,
  });

  const where: Prisma.MaintenanceRequestWhereInput = {
    organizationId,
  };

  if (filters.q) {
    where.OR = [
      {
        title: {
          contains: filters.q,
          mode: "insensitive",
        },
      },
      {
        description: {
          contains: filters.q,
          mode: "insensitive",
        },
      },
    ];
  }

  if (filters.status && filters.status !== "unspecified") {
    where.status = filters.status;
  }

  if (filters.propertyId) {
    where.affectedProperties = {
      some: {
        id: filters.propertyId,
      },
    };
  }

  if (filters.unitId) {
    where.affectedUnits = {
      some: {
        id: filters.unitId,
      },
    };
  }

  const [maintenanceRequests, count] = await Promise.all([
    prisma.maintenanceRequest.findMany({
      where,
      take: filters.limit,
      skip: (filters.page - 1) * filters.limit,
      include: {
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
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.maintenanceRequest.count({
      where,
    }),
  ]);

  return { maintenanceRequests, count };
}
