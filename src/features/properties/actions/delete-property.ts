"use server";

import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { Prisma, Property } from "@/prisma.gen/client";
import { purgeCache } from "@/services/caching/utils";
import { after } from "next/server";
import z from "zod";

export const deleteProperty = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(
    z.object({
      id: z.int(),
    })
  )
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to delete property without permission",
          status: "UNAUTHORIZED",
          entityType: "Property",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to delete this property.",
        logged: true,
      };
    }

    const { id } = parsedInput;
    let deleted: Property;
    try {
      deleted = await prisma.property.delete({
        where: {
          id,
        },
      });
    } catch (error) {
      // check if prisma error for none with given id
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        after(async () => {
          await logActivity({
            action: "Tried to delete non-existing property",
            status: "FAILED",
            entityType: "Property",
            metadata: { id, error: JSON.stringify(error) },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });

        return {
          success: false,
          message: "Property not found or already deleted.",
          logged: true,
        };
      }

      //   if prisma error indicate related fields prevent deletion
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2003"
      ) {
        after(async () => {
          await logActivity({
            action: `Blocked deletion of property #${id} due to existing related records (FK constraint)`,
            status: "FAILED",
            entityType: "Property",
            metadata: { id, error: JSON.stringify(error) },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });

        return {
          success: false,
          message:
            "Cannot delete property with existing related records (e.g., units). Please remove related records first.",
          logged: true,
        };
      }

      after(async () => {
        await logActivity({
          action: `Unexpected error deleting property #${id}`,
          status: "FAILED",
          entityType: "Property",
          metadata: { id, error: JSON.stringify(error) },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      throw error;
    }

    const actionDescription = `Deleted property '${deleted.name}' (#${deleted.id})`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
        entityType: "Property",
        status: "SUCCEEDED",
        entityId: deleted.id.toString(),
        metadata: deleted,
      });
    });

    purgeCache({
      model: "Property",
      id: deleted.id,
      orgId: ctx.organization.organizationId,
    });

    return {
      success: true,
      message: "Property deleted successfully.",
      pagination: false,
      payload: deleted,
      logged: true,
    };
  });
