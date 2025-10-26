import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

export const getTenanciesForDiscount = actionClient
  .use(
    authorize(
      {
        discount: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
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
      return {
        success: false,
        message: "Failed to fetch tenancies",
        logged: false,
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
      ...getActiveTenancyWhereClause(),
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
