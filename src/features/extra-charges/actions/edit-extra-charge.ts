"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { diffObjects } from "@/lib/diff";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { editExtraChargeSchema } from "../schemas/edit-extra-charge-schema";

export const editExtraCharge = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(editExtraChargeSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { id, frequencyType, frequencyInterval, ...updates } = parsedInput;

    // Ensure extra charge exists and belongs to organization
    const existingCharge = await prisma.extraCharge.findFirst({
      where: {
        id,
        organizationId: ctx.organization.organizationId,
      },
      include: {
        frequency: true,
      },
    });

    if (!existingCharge) {
      return {
        success: false,
        message: "Extra charge not found",
        logged: false,
      } as const;
    }

    // Build update data
    const updateData: {
      name?: string;
      description?: string;
      slug?: string;
      frequencyId?: number;
    } = {};

    if (updates.name !== undefined) {
      updateData.name = updates.name;
      // Update slug if name changes
      updateData.slug = updates.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      // Check slug uniqueness
      const duplicateSlug = await prisma.extraCharge.findFirst({
        where: {
          slug: updateData.slug,
          organizationId: ctx.organization.organizationId,
          id: { not: id },
        },
      });

      if (duplicateSlug) {
        return {
          success: false,
          message: "An extra charge with this name already exists",
          logged: false,
        } as const;
      }
    }

    if (updates.description !== undefined) {
      updateData.description = updates.description;
    }

    // Handle frequency update
    if (frequencyType !== undefined) {
      const frequency = await prisma.extraChargeFrequency.findFirst({
        where: {
          type: frequencyType,
          interval: frequencyInterval ?? null,
        },
      });

      updateData.frequencyId =
        frequency?.id ??
        (
          await prisma.extraChargeFrequency.create({
            data: {
              type: frequencyType,
              interval: frequencyInterval ?? null,
            },
          })
        ).id;
    }

    // Update extra charge
    const updatedCharge = await prisma.extraCharge.update({
      where: { id },
      data: updateData,
      include: {
        frequency: true,
      },
    });

    const diff = diffObjects(existingCharge, updatedCharge);
    const actionDescription = `Update Extra Charge '${updatedCharge.name}' — ${diff}`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "ExtraCharge",
        entityId: String(id),
        metadata: { before: existingCharge, after: updatedCharge },
        organizationId: ctx.organization?.organizationId ?? null,
        userId: ctx.organization?.userId ?? null,
      });
    });

    purgeCache({
      model: "ExtraCharge",
      orgId: ctx.organization.organizationId,
      id,
      mode: "immediate" as const,
    });

    return {
      success: true,
      message: "Extra charge updated successfully",
      logged: true,
      pagination: false,
      payload: updatedCharge,
    } as const;
  });
