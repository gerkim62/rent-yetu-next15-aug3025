"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { Prisma, Unit } from "@prisma/client";
import { z } from "zod";
import { purgeCache } from "@/services/caching/utils";
import { zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

const addUnitSchema = z.object({
  name: z.string().min(1, "Unit name is required").max(100),
  propertyId: z.number().int().positive(),
  rent: z.object({
    amount: z.number().positive("Rent must be greater than 0"),
  }),
});

export type AddUnitInput = z.infer<typeof addUnitSchema>;

export const addUnit = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(addUnitSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Ensure property belongs to the organization
    const property = await prisma.property.findFirst({
      where: {
        id: parsedInput.propertyId,
        organizationId: ctx.organization.organizationId,
      },
      select: { id: true, name: true },
    });

    if (!property) {
      return {
        success: false,
        message: "Selected property not found in your organization",
        logged: true,
      } as const;
    }

    let unit: Unit;
    try {
      unit = await prisma.unit.create({
        data: {
          name: parsedInput.name,
          rentHistory: {
            create: {
              amount: parsedInput.rent.amount,
              validUntil: null,
              validFrom: zonedStartOfMonth(new Date(), LOCAL_TIMEZONE),
            },
          },
          propertyId: parsedInput.propertyId,
        },
      });
    } catch (error) {
      const isUniqueConstraintsError =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";

      if (!isUniqueConstraintsError) throw error;

      return {
        success: false,
        message:
          "A unit with this name already exists in the selected property",
        logged: false,
      } as const;
    }

    const actionDescription = `Created unit '${unit.name}' (#${
      unit.id
    }) in property '${property?.name ?? parsedInput.propertyId}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "Unit",
        metadata: unit,
        entityId: unit.id.toString(),
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "Unit",
        orgId: ctx.organization.organizationId,
        id: unit.id,
        mode: "immediate" as const,
      },
      {
        model: "Property",
        id: unit.propertyId,
        orgId: ctx.organization.organizationId,
        mode: "swr" as const,
      },
      {
        model: "Tenant",
        orgId: ctx.organization.organizationId,
        mode: "swr" as const,
      },
    ]);

    return {
      success: true,
      payload: unit,
      message: "Unit added successfully",
      logged: true,
      pagination: false,
    } as const;
  });

export default addUnit;
