"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { buildUpdateTemplateSchema } from "../schemas/template-schema";

export const updateTemplate = actionClient
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .inputSchema(buildUpdateTemplateSchema(null))
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to update SMS template without permission",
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
      // Check if template exists and belongs to the organization
      const existingTemplate = await prisma.smsTemplate.findFirst({
        where: {
          id: parsedInput.id,
          organizationId: ctx.organization.organizationId,
        },
      });

      if (!existingTemplate) {
        return {
          success: false,
          message: "Template not found",
          logged: false,
          pagination: false,
        } as const;
      }

      const { event } = existingTemplate;
      const updateTemplateSchema = buildUpdateTemplateSchema(event);
      const validation = updateTemplateSchema.safeParse(parsedInput);
      if (!validation.success) {
        return {
          success: false,
          message:
            "This event type does not support some of the provided placeholders",
          logged: false,
          pagination: false,
        } as const;
      }

      const template = await prisma.smsTemplate.update({
        where: { id: parsedInput.id },
        data: {
          name: parsedInput.name,
          content: parsedInput.content,
        },
      });

      const actionDescription = `Updated SMS template '${template.name}' (#${template.id})`;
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
          id: template.id,
        },
        {
          model: "SmsSetting",
          orgId: ctx.organization.organizationId,
        },
      ]);

      return {
        success: true,
        message: "Template updated successfully",
        logged: true,
        payload: template,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error updating SMS template:", error);
      after(async () => {
        await logActivity({
          action: `Failed to update SMS template #${parsedInput.id}`,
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
        message: "Failed to update template",
        logged: true,
        pagination: false,
      } as const;
    }
  });

export default updateTemplate;