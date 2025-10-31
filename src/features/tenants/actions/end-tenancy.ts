"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { sendMoveOutSms } from "@/shared/server/sms";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

export const endTenancy = actionClient
  .use(
    authorize({
      tenant: ["manage"],
    })
  )
  .inputSchema(
    z.object({
      tenancyId: z.number().int().positive(),
      removedAt: z.date(),
    })
  )
  .action(async ({ parsedInput: { tenancyId, removedAt }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Ensure tenancy belongs to the org and is active
    const tenancy = await prisma.tenancy.findFirst({
      where: {
        id: tenancyId,
        ...getActiveTenancyWhereClause(),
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
        message: "This tenancy does not exist or has already been ended",
        logged: false,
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

      // Send automatic SMS if enabled
      await sendMoveOutSms({
        organizationId: ctx.organization.organizationId,
        tenantId: tenancy.tenantId,
        moveOutDate: removedAt,
        userId: ctx.organization.userId,
      });
    });

    purgeCache([
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: tenancy.id,
        mode: "swr" as const,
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
        mode: "immediate" as const,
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
