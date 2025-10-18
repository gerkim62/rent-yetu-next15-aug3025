"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { editRentSchema } from "../schemas/rent";
import { sendRentChangeSms } from "@/shared/server/sms";
import { diffObjects } from "@/lib/diff";

export const editRent = actionClient
  .use(
    authorize({
      rent: ["manage"],
    })
  )
  .inputSchema(editRentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { id, amount } = parsedInput;

    // Ensure the rent belongs to the organization
    const rent = await prisma.rent.findFirst({
      where: {
        id,
        unit: { property: { organizationId: ctx.organization.organizationId } },
      },
      include: {
        unit: {
          include: {
            property: true,
            tenancies: {
              where: { removedAt: null },
              include: { tenant: true },
              take: 1,
            },
          },
        },
      },
    });

    if (!rent) {
      return {
        success: false,
        message: "Rent not found or not accessible",
        logged: false,
      } as const;
    }

    // Update the rent amount
    const updatedRent = await prisma.rent.update({
      where: { id },
      data: { amount },
    });

    const before = { amount: rent.amount };
    const afterData = { amount: updatedRent.amount };
    const diffText = diffObjects(before, afterData) || "no changes";
    const actionDescription = `Edited rent for unit '${rent.unit.name}' (property '${rent.unit.property.name}') changes => ${diffText}`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Rent",
        entityId: String(id),
        metadata: { before, after: afterData, changes: parsedInput },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });

      // Send automatic SMS if enabled and there's a current tenant
      const currentTenancy = rent.unit.tenancies[0];
      if (currentTenancy) {
        await sendRentChangeSms({
          organizationId: ctx.organization.organizationId,
          tenantId: currentTenancy.tenantId,
          newRentAmount: updatedRent.amount,
          effectiveDate: rent.validFrom,
          userId: ctx.organization.userId,
        });
      }
    });

    purgeCache([
      {
        model: "Rent",
        orgId: ctx.organization.organizationId,
        id,
      },
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: rent.unit.id,
      },
      {
        model: "Property",
        orgId: ctx.organization.organizationId,
        id: rent.unit.property.id,
      },
    ]);

    return {
      success: true,
      message: "Rent updated successfully",
      logged: true,
      payload: updatedRent,
      pagination: false,
    } as const;
  });

export default editRent;
