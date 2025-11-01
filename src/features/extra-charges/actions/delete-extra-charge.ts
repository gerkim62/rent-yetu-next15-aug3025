"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { Prisma } from "@prisma/client";
import { after } from "next/server";
import { z } from "zod";

const deleteExtraChargeSchema = z.object({
  id: z.number().int().positive(),
});

export const deleteExtraCharge = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(deleteExtraChargeSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { id } = parsedInput;

    // Ensure extra charge exists and belongs to organization
    const existingCharge = await prisma.extraCharge.findFirst({
      where: {
        id,
        organizationId: ctx.organization.organizationId,
      },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            unitExtraCharge: true,
          },
        },
      },
    });

    if (!existingCharge) {
      return {
        success: false,
        message: "Extra charge not found",
        logged: false,
      } as const;
    }

    // Check for associated unit extra charges
    if (existingCharge._count.unitExtraCharge > 0) {
      return {
        success: false,
        message: `Cannot delete this extra charge because it is assigned to ${existingCharge._count.unitExtraCharge} unit${existingCharge._count.unitExtraCharge > 1 ? "s" : ""}. Remove all unit assignments first.`,
        logged: false,
      } as const;
    }

    // Delete extra charge
    try {
      await prisma.extraCharge.delete({
        where: { id },
      });
    } catch (error) {
      // Handle constraint violations
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2003"
      ) {
        return {
          success: false,
          message:
            "Cannot delete this extra charge because it has associated records",
          logged: false,
        } as const;
      }

      throw error;
    }

    const actionDescription = `Delete Extra Charge '${existingCharge.name}' (#${existingCharge.id})`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "ExtraCharge",
        entityId: String(id),
        metadata: { deletedCharge: existingCharge },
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
      message: "Extra charge deleted successfully",
      logged: true,
      pagination: false,
      payload: existingCharge,
    } as const;
  });
