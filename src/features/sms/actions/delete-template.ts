"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { z } from "zod";

const deleteTemplateSchema = z.object({
  id: z.number(),
});

export const deleteTemplate = actionClient
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .inputSchema(deleteTemplateSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to delete SMS template without permission",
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
        } as const;
      }

      if (existingTemplate.event !== "general") {
        return {
          success: false,
          message: "Selected template cannot be deleted",
          logged: false,
        } as const;
      }

     const deleted = await prisma.smsTemplate.delete({
       where: { id: parsedInput.id },
     });

     const actionDescription = `Deleted SMS template '${existingTemplate.name}' (#${parsedInput.id})`;
     after(async () => {
       await logActivity({
         action: actionDescription,
         status: "SUCCEEDED",
         entityType: "SmsTemplate",
         entityId: String(parsedInput.id),
         metadata: { templateName: existingTemplate.name },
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
       message: "Template deleted successfully",
       logged: true,
       pagination: false,
       payload: deleted,
     } as const;
    } catch (error) {
      console.error("Error deleting SMS template:", error);
      after(async () => {
        await logActivity({
          action: `Failed to delete SMS template #${parsedInput.id}`,
          status: "FAILED",
          entityType: "SmsTemplate",
          metadata: { id: parsedInput.id, error: error instanceof Error ? error.message : String(error) },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to delete template",
        logged: true,
      } as const;
    }
  });

export default deleteTemplate;