"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { diffObjects } from "@/lib/diff";
import { prisma } from "@/lib/prisma";
import { purgeCache } from "@/services/caching/utils";
import { editDiscountSchema } from "../schemas/edit-discount";

export const editDiscount = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(editDiscountSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to edit discount without permission",
          status: "UNAUTHORIZED",
          entityType: "Transaction",
          metadata: parsedInput,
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

    const { id, ...updates } = parsedInput;

    // Remove undefined values to avoid Prisma errors
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );

    // Ensure discount exists and belongs to the organization
    const existingDiscount = await prisma.transaction.findFirst({
      where: {
        id,
        type: "VIRTUAL",
        tenancy: {
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
      },
      include: {
        tenancy: {
          select: {
            id: true,
            tenant: { select: { name: true } },
            unit: {
              select: { name: true, property: { select: { name: true } } },
            },
          },
        },
      },
    });

    if (!existingDiscount) {
      return {
        success: false,
        message: "Discount not found in your organization",
        logged: false,
      } as const;
    }

    // If tenancyId is being changed, verify the new tenancy exists
    if (updates.tenancyId && updates.tenancyId !== existingDiscount.tenancyId) {
      const newTenancy = await prisma.tenancy.findFirst({
        where: {
          id: updates.tenancyId,
          unit: {
            property: { organizationId: ctx.organization.organizationId },
          },
        },
      });

      if (!newTenancy) {
        return {
          success: false,
          message: "Selected tenancy not found in your organization",
          logged: false,
        } as const;
      }
    }

    const updatedDiscount = await prisma.transaction.update({
      where: { id },
      data: cleanUpdates,
    });

    const diff = diffObjects(existingDiscount, updatedDiscount);
    const actionDescription = `Updated discount (#${id}) for tenant '${existingDiscount.tenancy.tenant.name}': ${diff}`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Transaction",
        metadata: { before: existingDiscount, after: updatedDiscount },
        entityId: String(id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Transaction",
        orgId: ctx.organization.organizationId,
        id,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: existingDiscount.tenancyId,
      },
    ]);

    return {
      success: true,
      payload: updatedDiscount,
      message: "Discount updated successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default editDiscount;
