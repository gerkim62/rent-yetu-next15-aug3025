import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { getActivitiesSchema } from "../schemas/get-activities";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { Prisma } from "@prisma/client";
import { enrollToCaching } from "@/services/caching/utils";

export const getActivities = actionClient
  .use(
    authorize({
      activity: ["read"],
    })
  )
  .inputSchema(getActivitiesSchema)
  .action(async ({ parsedInput, clientInput, ctx }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to access activity logs without permission",
          status: "UNAUTHORIZED",
          entityType: "Activity",
          metadata: clientInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You are not authorized to view activity logs",
        logged: true,
      };
    }

    if (!ctx.organization) {
      after(() => {
        logActivity({
          action: "Tried to access activity logs without activeOrganization",
          status: "UNAUTHORIZED",
          entityType: "Activity",
          metadata: clientInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Organization not found",
        logged: true,
      };
    }

    const { page, limit, status, entityType, userId } = parsedInput;
    const skip = (page - 1) * limit;

    try {
      const whereClause = {
        organizationId: ctx.organization.organizationId,
        ...(status && { status }),
        ...(entityType && { entityType }),
        ...(userId && { userId }),
      } satisfies Prisma.ActivityWhereInput;

      console.log(whereClause, "during where clause get activities");

      const { activities, totalCount, entities } =
        await fetchActivitiesWithCaching({
          whereClause,
          skip,
          limit,
        });

      const pagination = createPaginationMeta({
        page,
        limit,
        total: totalCount,
      });

      return {
        success: true,
        message: "Activities fetched successfully",
        logged: false,
        payload: {
          activities,
          entities,
        },
        pagination,
      };
    } catch (error) {
      console.error("Error fetching activities:", error);
      after(() => {
        logActivity({
          action: "Failed to retrieve activity logs due to database error",
          status: "FAILED",
          entityType: "Activity",
          metadata: {
            ...clientInput,
            filters: parsedInput,
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to fetch activity logs",
        logged: true,
      };
    }
  });

async function fetchActivitiesWithCaching({
  whereClause,
  skip,
  limit,
}: {
  whereClause: Prisma.ActivityWhereInput;
  skip: number;
  limit: number;
}) {
  "use cache";
  const orgId =
    typeof whereClause.organizationId === "string"
      ? whereClause.organizationId
      : null;
  enrollToCaching({
    model: "Activity",
    orgId: orgId,
  });

  const [activities, totalCount, entities] = await Promise.all([
    prisma.activity.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.activity.count({
      where: whereClause,
    }),
    prisma.activity.groupBy({
      by: ["entityType"],
      where: {
        organizationId: whereClause.organizationId,
      },
    }),
  ]);

  return { activities, totalCount, entities };
}
