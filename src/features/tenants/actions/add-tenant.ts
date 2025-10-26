"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { PhoneNumberSchema } from "@/lib/zod";
import { purgeCache } from "@/services/caching/utils";
import { sendTenantAddedSms } from "@/shared/server/sms";
import { app } from "@/shared/constants/app";
import { logActivity } from "@/shared/server/logging";
import { zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { after } from "next/server";
import { z } from "zod";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

const AddTenantSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: PhoneNumberSchema,
  unitId: z.number().int().positive(),
  openingBalance: z.number({
    error: "Opening balance must be a number",
  }),
  emergencyContact: z.string().optional(),
});

export const addTenant = actionClient
  .use(
    authorize({
      tenant: ["manage"],
    })
  )
  .inputSchema(AddTenantSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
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
      return {
        success: false,
        message: "Unit not found or not accessible",
        logged: false,
      } as const;
    }

    // Prevent assigning tenant to an occupied unit (active tenancy exists)
    const activeTenancy = await prisma.tenancy.findFirst({
      where: { unitId: parsedInput.unitId, ...getActiveTenancyWhereClause() },
      select: { id: true },
    });

    if (activeTenancy) {
      return {
        success: false,
        message:
          "This unit is already occupied. End the current tenancy first.",
        logged: false,
      } as const;
    }

    // Create tenant and tenancy
    const tenant = await prisma.tenant.create({
      data: {
        name: parsedInput.name,
        phone: parsedInput.phone,
        email: null,
        emergencyContact: parsedInput.emergencyContact || null,
      },
    });

    const tenancy = await prisma.tenancy.create({
      data: {
        tenantId: tenant.id,
        unitId: parsedInput.unitId,
        assignedAt: zonedStartOfMonth(new Date(), LOCAL_TIMEZONE),
        transactions: {
          create: {
            amount: parsedInput.openingBalance,
            type: "REAL",
            description: `Initial balance when tenant added to ${app.name} system`,
            method: "CASH",
            reference: "Opening Balance",
          },
        },
      },
    });

    const actionDescription = `Created tenant '${tenant.name}' (#${tenant.id}) for unit '${unit?.name}' (property '${unit?.property.name}') with opening balance of ${parsedInput.openingBalance}`;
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

      // Send automatic SMS if enabled
      await sendTenantAddedSms({
        organizationId: ctx.organization.organizationId,
        tenantId: tenant.id,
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
        id: tenant.id,
        mode: "immediate" as const,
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
