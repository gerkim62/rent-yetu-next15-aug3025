"use server";

import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { Prisma, Unit } from "@prisma/client";
import { purgeCache } from "@/services/caching/utils";
import { after } from "next/server";
import z from "zod";

export const deleteUnit = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(
    z.object({
      id: z.int(),
    })
  )
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You do not have permission to delete this unit.",
        logged: false,
      } as const;
    }

    const { id } = parsedInput;
    let deleted: Unit & { property: { name: string } };
    try {
      deleted = await prisma.unit.delete({
        where: { id },
        include: {
          property: {
            select: {
              name: true,
            },
          },
        },
      });
    } catch (error) {
      // Not found
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return {
          success: false,
          message: "Unit not found or already deleted.",
          logged: false,
        } as const;
      }

      // Foreign key constraint (e.g., active tenancies/payments)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2003"
      ) {
        return {
          success: false,
          message:
            "It is not possible to delete a unit which has ever had a tenant, even if the tenant has been removed.",
          logged: false,
        } as const;
      }

      throw error;
    }

    const actionDescription = `Delete Unit '${deleted.name}' (#${deleted.id}) from Property '${deleted.property.name}' (#${deleted.propertyId})`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
        entityType: "Unit",
        status: "SUCCEEDED",
        entityId: deleted.id.toString(),
        metadata: deleted,
      });
    });

    purgeCache([
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: deleted.id,
        mode: "immediate" as const,
      },
      {
        model: "Property",
        id: deleted.propertyId,
        orgId: ctx.organization.organizationId,
        mode: "swr" as const,
      },
    ]);

    return {
      success: true,
      message: "Unit deleted successfully.",
      pagination: false,
      payload: deleted,
      logged: true,
    } as const;
  });

export default deleteUnit;
