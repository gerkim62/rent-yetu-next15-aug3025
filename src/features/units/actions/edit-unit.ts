"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { diffObjects } from "@/lib/diff";
import { prisma } from "@/lib/prisma";
import { Prisma, Unit } from "@prisma/client";
import { z } from "zod";
import { purgeCache } from "@/services/caching/utils";

const editUnitSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1).max(100).optional(),
  propertyId: z.number().int().positive().optional(),
});

export type EditUnitInput = z.infer<typeof editUnitSchema>;

export const editUnit = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(editUnitSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        logged: false,
        message: "You are not authorized to perform this action",
      } as const;
    }

    if (!ctx.organization) {
      return {
        success: false,
        message: "Organization not found",
        logged: false,
      } as const;
    }

    const { id, propertyId, ...updateData } = parsedInput;

    // Ensure unit belongs to the organization
    const existingUnit = await prisma.unit.findFirst({
      where: {
        id,
        property: { organizationId: ctx.organization.organizationId },
      },
      include: {
        property: { select: { id: true, organizationId: true, name: true } },
      },
    });

    if (!existingUnit) {
      return {
        success: false,
        message: "Unit not found or you don't have permission to edit it",
        logged: false,
      } as const;
    }

    // If propertyId is changing, ensure new property also belongs to org
    let validatedPropertyId: number | undefined = undefined;
    if (propertyId !== undefined) {
      const targetProp = await prisma.property.findFirst({
        where: {
          id: propertyId,
          organizationId: ctx.organization.organizationId,
        },
        select: { id: true },
      });
      if (!targetProp) {
        return {
          success: false,
          message: "Selected property not found in your organization",
          logged: false,
        } as const;
      }
      validatedPropertyId = targetProp.id;
    }

    const filteredUpdateData: Partial<Pick<Unit, "name" | "propertyId">> =
      Object.fromEntries(
        Object.entries(updateData).filter(([, value]) => value !== undefined)
      );

    try {
      const updated = await prisma.unit.update({
        where: { id },
        data: {
          ...filteredUpdateData,
          ...(validatedPropertyId ? { propertyId: validatedPropertyId } : {}),
        },
      });

      const flatBefore = {
        name: existingUnit.name,
      };
      const flatAfter = {
        name: updated.name,
      };
      const diffText = diffObjects(flatBefore, flatAfter) || "no changes";
      const actionDescription = `Edited unit '${updated.name}' (#${updated.id}) changes => ${diffText}`;
      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "Unit",
          metadata: {
            before: existingUnit,
            after: updated,
            changes: { ...filteredUpdateData, propertyId: validatedPropertyId },
          },
          entityId: updated.id.toString(),
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      purgeCache([
        {
          model: "Unit",
          orgId: ctx.organization.organizationId,
          id: updated.id,
          mode: "immediate" as const,
        },
        {
          model: "Property",
          id: updated.propertyId,
          orgId: ctx.organization.organizationId,
          mode: "swr" as const,
        },
      ]);

      return {
        success: true,
        payload: updated,
        message: "Unit updated successfully",
        logged: true,
        pagination: false,
      } as const;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return {
          success: false,
          message:
            "A unit with this name already exists in the selected property",
          logged: false,
        } as const;
      }
      throw error;
    }
  });

export default editUnit;
