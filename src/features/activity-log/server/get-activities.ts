import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { getActivitiesSchema } from "../schemas/get-activities";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { Prisma } from "@prisma/client";
import { enrollToCaching } from "@/services/caching/utils";

export const getActivities = actionClient
  .use(
    authorize(
      {
        activity: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(getActivitiesSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { page, limit, status, entityType, userId, q } = parsedInput;
    const skip = (page - 1) * limit;

    try {
      const whereClause = {
        organizationId: ctx.organization.organizationId,
        ...(status && { status }),
        ...(entityType && { entityType }),
        ...(userId && { userId }),
        ...(q && { action: { contains: q, mode: "insensitive" as const } }),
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
      return {
        success: false,
        message: "Failed to fetch activity logs",
        logged: false,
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
