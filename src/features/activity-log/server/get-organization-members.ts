import "server-only";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";

export const getOrganizationMembers = actionClient
  .use(
    authorize(
      {
        activity: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    try {
      const members = await fetchMembersWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true,
        message: "Members fetched successfully",
        logged: false,
        pagination: false,
        payload: {
          members,
        },
      };
    } catch (error) {
      console.error("Error fetching organization members:", error);
      return {
        success: false,
        message: "Failed to fetch organization members",
        logged: false,
      };
    }
  });

async function fetchMembersWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Member",
    orgId: organizationId,
  });

  const members = await prisma.member.findMany({
    where: {
      organizationId,
    },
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
  });

  return members;
}
