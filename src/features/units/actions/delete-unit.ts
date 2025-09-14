"use server";

import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { Prisma, Unit } from "@/prisma.gen/client";
import { purgeCache } from "@/services/caching/utils";
import { after } from "next/server";
import z from "zod";

export const deleteUnit = actionClient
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
          action: "Tried to delete unit without permission",
          status: "UNAUTHORIZED",
          entityType: "Unit",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to delete this unit.",
        logged: true,
      } as const;
    }

    const { id } = parsedInput;
    let deleted: Unit;
    try {
      deleted = await prisma.unit.delete({
        where: { id },
      });
    } catch (error) {
      // Not found
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        after(async () => {
          await logActivity({
            action: "Tried to delete non-existing unit",
            status: "FAILED",
            entityType: "Unit",
            metadata: { id, error: JSON.stringify(error) },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });

        return {
          success: false,
          message: "Unit not found or already deleted.",
          logged: true,
        } as const;
      }

      // Foreign key constraint (e.g., active tenancies/payments)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2003"
      ) {
        after(async () => {
          await logActivity({
            action: `Blocked deletion of unit #${id} due to existing related records (FK constraint)`,
            status: "FAILED",
            entityType: "Unit",
            metadata: { id, error: JSON.stringify(error) },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });

        return {
          success: false,
          message:
            "Cannot delete unit with existing related records (e.g., active tenancies or payments). Remove related records first.",
          logged: true,
        } as const;
      }

      after(async () => {
        await logActivity({
          action: `Unexpected error deleting unit #${id}`,
          status: "FAILED",
          entityType: "Unit",
          metadata: { id, error: JSON.stringify(error) },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      throw error;
    }

    const actionDescription = `Deleted unit '${deleted.name}' (#${deleted.id})`;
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
      },
      {
        model: "Property",
        id: deleted.propertyId,
        orgId: ctx.organization.organizationId,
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
