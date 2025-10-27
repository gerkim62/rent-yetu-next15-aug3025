"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { PhoneNumberSchema } from "@/lib/zod";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { z } from "zod";

const EditTenantDetailsSchema = z.object({
  tenantId: z.number().int().positive(),
  name: z.string().min(1, "Name is required"),
  phone: PhoneNumberSchema,
  email: z.string().email().optional().or(z.literal("")),
});

export const editTenantDetails = actionClient
  .use(
    authorize({
      tenant: ["manage"],
    })
  )
  .inputSchema(EditTenantDetailsSchema)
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
      select: { id: true, name: true, phone: true, email: true },
    });

    if (!tenant) {
      return {
        success: false,
        message: "Tenant not found or not accessible",
        logged: false,
      } as const;
    }

    // Update the tenant details
    const updatedTenant = await prisma.tenant.update({
      where: { id: parsedInput.tenantId },
      data: {
        name: parsedInput.name,
        phone: parsedInput.phone,
        email: parsedInput.email || null,
      },
    });

    const actionDescription = `Updated tenant '${tenant.name}' (#${tenant.id}) details from name: '${tenant.name}' → '${parsedInput.name}', phone: '${tenant.phone}' → '${parsedInput.phone}', email: '${tenant.email || 'none'}' → '${parsedInput.email || 'none'}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Tenant",
        entityId: String(tenant.id),
        metadata: { input: parsedInput, previous: tenant },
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
      message: "Tenant details updated successfully",
      logged: true,
      pagination: false,
      payload: updatedTenant,
    } as const;
  });

export default editTenantDetails;