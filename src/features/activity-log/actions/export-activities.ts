"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

async function fetchActivitiesWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([{
    model: "Activity",
    orgId: organizationId,
  }]);

  return await prisma.activity.findMany({
    where: {
      organizationId,
    },
    select: {
      id: true,
      action: true,
      status: true,
      entityType: true,
      entityId: true,
      createdAt: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      organization: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export const exportActivities = actionClient
  .use(
    authorize({
      activity: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const activities = await fetchActivitiesWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into UI-ready format
    const formatted = activities.map((activity) => {
      return {
        "Activity ID": activity.id,
        Action: activity.action,
        Status: activity.status,
        "Entity Type": activity.entityType ?? "",
        "Entity ID": activity.entityId ?? "",
        "User Name": activity.user?.name ?? "",
        "User Email": activity.user?.email ?? "",
        "Organization Name": activity.organization?.name ?? "",
        Timestamp: new Date(activity.createdAt).toLocaleString(),
        "Created At": activity.createdAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Activities exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
