import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

export const getTenanciesForDiscount = actionClient
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access tenancies without permission",
          status: "UNAUTHORIZED",
          entityType: "Tenancy",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view tenancies.",
        logged: true,
      } as const;
    }

    try {
      const tenancies = await fetchTenanciesWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true,
        message: "Tenancies fetched successfully",
        logged: false,
        payload: tenancies,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error fetching tenancies:", error);
      after(async () => {
        await logActivity({
          action: "Failed to retrieve tenancies list due to database error",
          status: "FAILED",
          entityType: "Tenancy",
          metadata: {
            ...ctx,
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to fetch tenancies",
        logged: true,
      } as const;
    }
  });

async function fetchTenanciesWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Tenancy",
    orgId: organizationId,
  });

  const tenancies = await prisma.tenancy.findMany({
    where: {
      removedAt: null,
      unit: {
        property: { organizationId },
      },
    },
    select: {
      id: true,
      tenant: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      unit: {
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
    orderBy: [
      { unit: { property: { name: "asc" } } },
      { unit: { name: "asc" } },
    ],
  });

  return tenancies;
}

export default getTenanciesForDiscount;
