"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { z } from "zod";
import { after } from "next/server";

const EditEmergencyContactSchema = z.object({
  tenantId: z.number().int().positive(),
  emergencyContact: z.string().optional(),
});

export const editEmergencyContact = actionClient
  .use(
    authorize({
      tenant: ["manage"],
    })
  )
  .inputSchema(EditEmergencyContactSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Ensure the tenant belongs to the same organization
    const tenant = await prisma.tenant.findFirst({
      where: {
        id: parsedInput.tenantId,
        tenancies: {
          some: {
            unit: {
              property: { organizationId: ctx.organization.organizationId },
            },
          },
        },
      },
      select: { id: true, name: true, emergencyContact: true },
    });

    if (!tenant) {
      return {
        success: false,
        message: "Tenant not found or not accessible",
        logged: false,
      } as const;
    }

    // Update the emergency contact
    const updatedTenant = await prisma.tenant.update({
      where: { id: parsedInput.tenantId },
      data: { emergencyContact: parsedInput.emergencyContact || null },
    });

    const actionDescription = `Updated emergency contact for tenant '${tenant.name}' (#${tenant.id}) from '${tenant.emergencyContact || 'none'}' to '${parsedInput.emergencyContact || 'none'}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Tenant",
        entityId: String(tenant.id),
        metadata: { input: parsedInput, previous: tenant.emergencyContact },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Tenant",
        orgId: ctx.organization.organizationId,
        id: tenant.id,
        mode: "immediate" as const,
      },
    ]);

    return {
      success: true,
      message: "Emergency contact updated successfully",
      logged: true,
      pagination: false,
      payload: updatedTenant,
    } as const;
  });

export default editEmergencyContact;