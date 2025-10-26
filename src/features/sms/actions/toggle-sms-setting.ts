"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import z from "zod";

export const toggleSmsSetting = actionClient
  .inputSchema(
    z.object({
      id: z.coerce.number(),
      newEnabled: z.boolean(),
    })
  )
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .action(async ({ parsedInput, ctx }) => {
    const { id, newEnabled } = parsedInput;
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
        pagination: false,
      } as const;
    }

    try {
      const setting = await prisma.smsSetting.update({
        where: {
          id,
          organizationId: ctx.organization.organizationId,
        },
        data: {
          enabled: newEnabled,
        },
      });
      after(async () => {
        await logActivity({
          action: `Toggled SMS setting: ${setting.title} to ${
            newEnabled ? "enabled" : "disabled"
          }`,
          status: "SUCCEEDED",
          entityType: "SmsSetting",
          entityId: setting.id.toString(),
          organizationId: ctx.organization?.organizationId,
          userId: ctx.organization?.userId,
        });
      });

      purgeCache([
        {
          model: "SmsSetting",
          orgId: ctx.organization.organizationId,
          mode: "immediate" as const,
        },
      ]);

      return {
        success: true,
        message: `Setting ${newEnabled ? "enabled" : "disabled"} successfully`,
        payload: setting,
        pagination: false,
        logged: true,
      };
    } catch (error) {
      console.error("Error toggling SMS setting:", error);
      return {
        success: false,
        message: "Failed to toggle setting",
        logged: false,
        pagination: false,
      } as const;
    }
  });
