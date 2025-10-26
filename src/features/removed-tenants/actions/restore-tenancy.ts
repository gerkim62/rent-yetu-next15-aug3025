"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

export const restoreTenancy = actionClient
  .use(
    authorize({
      tenant: ["manage"],
    })
  )
  .inputSchema(
    z.object({
      tenancyId: z.number().int().positive(),
    })
  )
  .action(async ({ parsedInput: { tenancyId }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Ensure tenancy belongs to the org and is removed
    const tenancy = await prisma.tenancy.findFirst({
      where: {
        id: tenancyId,
        removedAt: { not: null },
        unit: {
          property: { organizationId: ctx.organization.organizationId },
        },
      },
      select: {
        id: true,
        unitId: true,
        tenantId: true,
        tenant: { select: { name: true } },
        unit: { select: { name: true, property: { select: { name: true } } } },
      },
    });

    if (!tenancy) {
      return {
        success: false,
        message: "This tenancy does not exist or is not removed",
        logged: false,
      } as const;
    }

    // Check if the unit has been assigned another tenant
    const activeTenancy = await prisma.tenancy.findFirst({
      where: {
        unitId: tenancy.unitId,
        ...getActiveTenancyWhereClause(),
        unit: {
          property: { organizationId: ctx.organization.organizationId },
        },
      },
      select: {
        id: true,
        tenant: { select: { name: true } },
      },
    });

    if (activeTenancy) {
      return {
        success: false,
        message: `Cannot restore tenancy. Unit '${tenancy.unit.name}' is currently assigned to tenant '${activeTenancy.tenant.name}'`,
        logged: false,
      } as const;
    }

    const updated = await prisma.tenancy.update({
      where: { id: tenancyId },
      data: { removedAt: null },
    });

    const actionDescription = `Restored tenancy (#${tenancyId}) for tenant '${tenancy?.tenant.name}' unit '${tenancy?.unit.name}' property '${tenancy?.unit.property.name}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Tenancy",
        entityId: String(tenancyId),
        metadata: { tenancyId },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: tenancy.id,
        mode: "immediate" as const,
      },
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: tenancy.unitId,
        mode: "swr" as const,
      },
      {
        model: "Tenant",
        orgId: ctx.organization.organizationId,
        id: tenancy.tenantId,
        mode: "swr" as const,
      },
    ]);

    return {
      success: true,
      message: "Tenant restored to unit",
      logged: true,
      pagination: false,
      payload: updated,
    } as const;
  });

export default restoreTenancy;