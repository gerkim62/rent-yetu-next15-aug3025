import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { getActivitiesSchema } from "../schemas/get-activities";
import { createPaginationMeta } from "@/features/shared/utils/pagination";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { Prisma } from "@/prisma.gen/client";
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

    const { page, limit, status, entity, userId } = parsedInput;
    const skip = (page - 1) * limit;

    // ("use cache");
    // enrollToCaching({
    //   model: "Activity",
    //   orgId: ctx.organization.organizationId,
    // });
    try {
      const whereClause = {
        organizationId: ctx.organization.organizationId,
        ...(status && { status }),
        ...(entity && { entity }),
        ...(userId && { userId }),
      } satisfies Prisma.ActivityWhereInput;

      console.log(whereClause, "during where clause get activities");

      const [activities, totalCount] = await Promise.all([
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
      ]);

      const pagination = createPaginationMeta({
        page,
        limit,
        total: totalCount,
      });

      after(() => {
        const filtersSummary =
          [
            status ? `status=${status}` : null,
            entity ? `entity=${entity}` : null,
            userId ? `userId=${userId}` : null,
          ]
            .filter(Boolean)
            .join(" ") || "none";
        logActivity({
          action: `Fetched activity logs page=${page} limit=${limit} filters:${filtersSummary}`,
          status: "SUCCEEDED",
          entityType: "Activity",
          metadata: clientInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: true,
        message: "Activities fetched successfully",
        logged: true,
        payload: {
          activities,
        },
        pagination,
      };
    } catch (error) {
      console.error("Error fetching activities:", error);
      after(() => {
        logActivity({
          action: "Failed to fetch activity logs",
          status: "FAILED",
          entityType: "Activity",
          metadata: clientInput,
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
