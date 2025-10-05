"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { editRentSchema } from "../schemas/rent";

export const editRent = actionClient
  .use(
    authorize({
      rent: ["manage"],
    })
  )
  .inputSchema(editRentSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to edit rent without permission",
          status: "UNAUTHORIZED",
          entityType: "Rent",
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

    const { id, amount } = parsedInput;

    // Ensure the rent belongs to the organization
    const rent = await prisma.rent.findFirst({
      where: {
        id,
        unit: { property: { organizationId: ctx.organization.organizationId } },
      },
      include: { unit: { include: { property: true } } },
    });

    if (!rent) {
      after(async () => {
        await logActivity({
          action: `Tried to edit rent with ID ${id} but rent not found`,
          status: "FAILED",
          entityType: "Rent",
          metadata: { rentId: id },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Rent not found or not accessible",
        logged: true,
      } as const;
    }

    // Update the rent amount
    const updatedRent = await prisma.rent.update({
      where: { id },
      data: { amount },
    });

    const actionDescription = `Edited rent amount to ${amount} for unit '${rent.unit.name}' (property '${rent.unit.property.name}')`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Rent",
        entityId: String(id),
        metadata: { input: parsedInput },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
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
