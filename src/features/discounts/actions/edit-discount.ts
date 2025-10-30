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
      discount: ["manage"],
    })
  )
  .inputSchema(editDiscountSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { id, ...updates } = parsedInput;

    // Remove undefined values to avoid Prisma errors
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );

    // Ensure discount exists and belongs to the organization
    const existingDiscount = await prisma.rentPayment.findFirst({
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

    const updatedDiscount = await prisma.rentPayment.update({
      where: { id },
      data: cleanUpdates,
    });

    const flatBefore = {
      amount: existingDiscount.amount,
      paidAt: existingDiscount.paidAt,
      method: existingDiscount.method,
      description: existingDiscount.description,
      reference: existingDiscount.reference,
    };
    const flatAfter = {
      amount: updatedDiscount.amount,
      paidAt: updatedDiscount.paidAt,
      method: updatedDiscount.method,
      description: updatedDiscount.description,
      reference: updatedDiscount.reference,
    };
    const diff = diffObjects(flatBefore, flatAfter) || "no changes";
    const actionDescription = `Updated discount (#${id}) for tenant '${existingDiscount.tenancy.tenant.name}': ${diff}`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "RentPayment",
        metadata: { before: existingDiscount, after: updatedDiscount },
        entityId: String(id),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "RentPayment",
        orgId: ctx.organization.organizationId,
        id,
        mode: "immediate" as const,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: existingDiscount.tenancyId,
        mode: "swr" as const,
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
