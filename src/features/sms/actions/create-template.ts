"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { buildCreateTemplateSchema } from "@/features/sms/schemas/template-schema";

export const createTemplate = actionClient
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .inputSchema(buildCreateTemplateSchema("general"))
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to create SMS template without permission",
          status: "UNAUTHORIZED",
          entityType: "SmsTemplate",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: true,
        pagination: false,
      } as const;
    }

    try {
      const template = await prisma.smsTemplate.create({
        data: {
          name: parsedInput.name,
          content: parsedInput.content,
          organizationId: ctx.organization.organizationId,
        },
      });

      const actionDescription = `Created SMS template '${template.name}' (#${template.id})`;
      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "SmsTemplate",
          entityId: String(template.id),
          metadata: { input: parsedInput },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      purgeCache([
        {
          model: "SmsTemplate",
          orgId: ctx.organization.organizationId,
        },
      ]);

      return {
        success: true,
        message: "Template created successfully",
        logged: true,
        payload: template,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error creating SMS template:", error);
      after(async () => {
        await logActivity({
          action: `Failed to create SMS template '${parsedInput.name}'`,
          status: "FAILED",
          entityType: "SmsTemplate",
          metadata: {
            input: parsedInput,
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to create template",
        logged: true,
        pagination: false,
      } as const;
    }
  });

export default createTemplate;