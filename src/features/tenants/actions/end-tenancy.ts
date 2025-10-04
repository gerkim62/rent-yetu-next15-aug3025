"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";

export const endTenancy = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(z.object({ 
    tenancyId: z.number().int().positive(),
    removedAt: z.date()
  }))
  .action(async ({ parsedInput: { tenancyId, removedAt }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to end tenancy without permission",
          status: "UNAUTHORIZED",
          entityType: "Tenancy",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: true,
      } as const;
    }

    // Ensure tenancy belongs to the org and is active
    const tenancy = await prisma.tenancy.findFirst({
      where: {
        id: tenancyId,
        removedAt: null,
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
      after(async () => {
        await logActivity({
          action: `Tried to end tenancy with ID ${tenancyId} but tenancy not found`,
          status: "FAILED",
          entityType: "Tenancy",
          metadata: { tenancyId },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "This tenancy does not exist or has already been ended",
        logged: true,
      } as const;
    }

    const updated = await prisma.tenancy.update({
      where: { id: tenancyId },
      data: { removedAt },
    });

    const actionDescription = `Ended tenancy (#${tenancyId}) for tenant '${tenancy?.tenant.name}' unit '${tenancy?.unit.name}' property '${tenancy?.unit.property.name}'`;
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
      },
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: tenancy.unitId,
      },
      {
        model: "Tenant",
        orgId: ctx.organization.organizationId,
        id: tenancy.tenantId,
      },
    ]);

    return {
      success: true,
      message: "Tenant removed from unit",
      logged: true,
      pagination: false,
      payload: updated,
    } as const;
  });

export default endTenancy;
