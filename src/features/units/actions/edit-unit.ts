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
      after(async () => {
        await logActivity({
          action: "Tried to edit unit without permission",
          status: "UNAUTHORIZED",
          entityType: "Unit",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        logged: true,
        message: "You are not authorized to perform this action",
      } as const;
    }

    if (!ctx.organization) {
      after(async () => {
        await logActivity({
          action: "Tried to edit unit without organizationId",
          status: "FAILED",
          entityType: "Unit",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "Organization not found",
        logged: true,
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
      after(async () => {
        await logActivity({
          action: `Tried to edit non-existent or unauthorized unit #${id}`,
          status: "FAILED",
          entityType: "Unit",
          metadata: parsedInput,
          entityId: id.toString(),
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "Unit not found or you don't have permission to edit it",
        logged: true,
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
        after(async () => {
          await logActivity({
            action: `Tried to edit unit with ID ${id} by changing property to ID ${propertyId} but target property not found`,
            status: "FAILED",
            entityType: "Unit",
            metadata: { unitId: id, targetPropertyId: propertyId },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
        return {
          success: false,
          message: "Selected property not found in your organization",
          logged: true,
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

      const diffText = diffObjects(existingUnit, updated) || "no changes";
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
        },
        {
          model: "Property",
          id: updated.propertyId,
          orgId: ctx.organization.organizationId,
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
        after(async () => {
          await logActivity({
            action: `Tried to edit unit '${existingUnit.name}' (#${existingUnit.id}) to conflicting name '${parsedInput.name}'`,
            status: "FAILED",
            entityType: "Unit",
            metadata: parsedInput,
            entityId: id.toString(),
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });

        return {
          success: false,
          message:
            "A unit with this name already exists in the selected property",
          logged: true,
        } as const;
      }
      throw error;
    }
  });

export default editUnit;
