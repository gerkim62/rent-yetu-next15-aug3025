"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import { after } from "next/server";
import { createExtraChargeSchema } from "../schemas/create-extra-charge-schema";

export const addExtraCharge = actionClient
  .use(
    authorize({
      property: ["manage"],
    })
  )
  .inputSchema(createExtraChargeSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    const { name, description, frequencyType, frequencyInterval } = parsedInput;

    // Create slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Check if slug already exists for this organization
    const existingCharge = await prisma.extraCharge.findFirst({
      where: {
        slug,
        organizationId: ctx.organization.organizationId,
      },
    });

    if (existingCharge) {
      return {
        success: false,
        message: "An extra charge with this name already exists",
        logged: false,
      } as const;
    }

    // Find or create frequency
    const frequency = await prisma.extraChargeFrequency.findFirst({
      where: {
        type: frequencyType,
        interval: frequencyInterval ?? null,
      },
    });

    const frequencyId =
      frequency?.id ??
      (
        await prisma.extraChargeFrequency.create({
          data: {
            type: frequencyType,
            interval: frequencyInterval ?? null,
          },
        })
      ).id;

    // Create extra charge
    const extraCharge = await prisma.extraCharge.create({
      data: {
        name,
        description,
        slug,
        frequencyId,
        organizationId: ctx.organization.organizationId,
      },
    });

    const actionDescription = `Create Extra Charge '${extraCharge.name}' with frequency '${frequencyType}${frequencyInterval ? ` (every ${frequencyInterval})` : ""}'`;

    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "ExtraCharge",
        entityId: String(extraCharge.id),
        metadata: { input: parsedInput },
        organizationId: ctx.organization?.organizationId ?? null,
        userId: ctx.organization?.userId ?? null,
      });
    });

    purgeCache({
      model: "ExtraCharge",
      orgId: ctx.organization.organizationId,
      id: extraCharge.id,
      mode: "immediate" as const,
    });

    return {
      success: true,
      message: "Extra charge created successfully",
      logged: true,
      pagination: false,
      payload: extraCharge,
    } as const;
  });
