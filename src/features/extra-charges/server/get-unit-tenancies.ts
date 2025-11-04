"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { z } from "zod";

const schema = z.object({
  unitExtraChargeId: z.number().int().positive(),
});

export const getUnitTenancies = actionClient
  .use(
    authorize(
      {
        property: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(schema)
  .action(async ({ ctx, parsedInput }) => {
    try {
      const { unitExtraChargeId } = parsedInput;

      const unitExtraCharge = await fetchUnitTenanciesWithCaching({
        organizationId: ctx.organization.organizationId,
        unitExtraChargeId,
      });

      if (!unitExtraCharge) {
        return {
          success: false,
          message: "Unit extra charge not found",
          logged: false,
        } as const;
      }

      // Get all tenancies for this unit
      const tenancies = unitExtraCharge.unit.tenancies.map((tenancy) => ({
        id: tenancy.id,
        tenant: {
          id: tenancy.tenant.id,
          name: tenancy.tenant.name,
        },
        assignedAt: tenancy.assignedAt,
        removedAt: tenancy.removedAt,
        isActive: !tenancy.removedAt || tenancy.removedAt > new Date(),
      }));

      return {
        success: true,
        message: "Tenancies fetched successfully",
        payload: { tenancies },
        pagination: false,
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error fetching unit tenancies:", error);
      return {
        success: false,
        message: "Failed to fetch unit tenancies",
        logged: false,
      } as const;
    }
  });

async function fetchUnitTenanciesWithCaching({
  organizationId,
  unitExtraChargeId,
}: {
  organizationId: string;
  unitExtraChargeId: number;
}) {
  "use cache";
  enrollToCaching({
    model: "UnitExtraCharge",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Tenancy",
    orgId: organizationId,
  });

  return prisma.unitExtraCharge.findFirst({
    where: {
      id: unitExtraChargeId,
      unit: {
        property: {
          organizationId,
        },
      },
    },
    select: {
      id: true,
      unit: {
        select: {
          id: true,
          tenancies: {
            select: {
              id: true,
              assignedAt: true,
              removedAt: true,
              tenant: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
            orderBy: {
              assignedAt: "desc",
            },
          },
        },
      },
    },
  });
}
