"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";

const AddTenantSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(3, "Phone is required"),
  unitId: z.number().int().positive(),
  movedInAt: z.date(),
});

export const addTenant = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(AddTenantSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to add tenant without permission",
          status: "UNAUTHORIZED",
          entityType: "Tenant",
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

    // Ensure the unit belongs to the same organization
    const unit = await prisma.unit.findFirst({
      where: {
        id: parsedInput.unitId,
        property: { organizationId: ctx.organization.organizationId },
      },
      select: { id: true, name: true, property: { select: { name: true } } },
    });

    if (!unit) {
      after(async () => {
        await logActivity({
          action: `Tried to add tenant '${parsedInput.name}' to unit with ID ${parsedInput.unitId} but unit not found`,
          status: "FAILED",
          entityType: "Tenant",
          metadata: { unitId: parsedInput.unitId },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Unit not found or not accessible",
        logged: true,
      } as const;
    }

    // Prevent assigning tenant to an occupied unit (active tenancy exists)
    const activeTenancy = await prisma.tenancy.findFirst({
      where: { unitId: parsedInput.unitId, removedAt: null },
      select: { id: true },
    });

    if (activeTenancy) {
      after(async () => {
        await logActivity({
          action: `Tried to add tenant '${parsedInput.name}' to unit with ID ${parsedInput.unitId} but unit is already occupied (active tenancy ID ${activeTenancy.id})`,
          status: "FAILED",
          entityType: "Tenant",
          metadata: {
            unitId: parsedInput.unitId,
            activeTenancyId: activeTenancy.id,
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message:
          "This unit is already occupied. End the current tenancy first.",
        logged: true,
      } as const;
    }

    // Create tenant and tenancy
    const tenant = await prisma.tenant.create({
      data: {
        name: parsedInput.name,
        phone: parsedInput.phone,
        email: "",
      },
    });

    const tenancy = await prisma.tenancy.create({
      data: {
        tenantId: tenant.id,
        unitId: parsedInput.unitId,
        assignedAt: parsedInput.movedInAt,
      },
    });

    const actionDescription = `Created tenant '${tenant.name}' (#${tenant.id}) for unit '${unit?.name}' (property '${unit?.property.name}')`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Tenant",
        entityId: String(tenant.id),
        metadata: { input: parsedInput, tenancyId: tenancy.id },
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
        id: tenant.id,
      },
    ]);

    return {
      success: true,
      message: "Tenant added successfully",
      logged: true,
      pagination: false,
      payload: { tenant, tenancy },
    } as const;
  });

export default addTenant;
