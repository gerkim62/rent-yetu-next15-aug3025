"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const getActivitiesSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  status: z.enum(["UNAUTHORIZED", "SUCCEEDED", "FAILED"]).optional(),
  entityType: z.string().optional(),
});

export const getActivities = actionClient
  .use(
    authorize({
      property: ["read"], // Basic read permission for activity log
    })
  )
  .inputSchema(getActivitiesSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You are not authorized to view activity logs",
      };
    }

    if (!ctx.organization) {
      return {
        success: false,
        message: "Organization not found",
      };
    }

    const { page, limit, status, entityType } = parsedInput;
    const skip = (page - 1) * limit;

    try {
      const whereClause = {
        organizationId: ctx.organization.id,
        ...(status && { status }),
        ...(entityType && { entityType }),
      };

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

      const totalPages = Math.ceil(totalCount / limit);

      return {
        success: true,
        message: "Activities fetched successfully",
        payload: {
          activities,
          pagination: {
            currentPage: page,
            totalPages,
            totalCount,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
          },
        },
      };
    } catch (error) {
      console.error("Error fetching activities:", error);
      return {
        success: false,
        message: "Failed to fetch activity logs",
      };
    }
  });
