"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { sendSMS } from "@/services/sms";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";
import z from "zod";

const retrySmsSchema = z.object({
  smsSentId: z.number(),
});

export const retrySms = actionClient
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .inputSchema(retrySmsSchema)
  .action(async ({ parsedInput: { smsSentId }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false as const,
        message: "You are not authorized to perform this action",
        payload: null,
        pagination: false as const,
        logged: false as const,
      };
    }

    try {
      // Get the failed SMS message
      const smsSent = await prisma.smsSent.findFirst({
        where: {
          id: smsSentId,
          status: "failed",
          organizationId: ctx.organization.organizationId,
        },
        include: {
          recipient: {
            select: {
              phone: true,
            },
          },
        },
      });

      if (!smsSent) {
        return {
          success: false as const,
          message: "SMS message not found or not failed",
          payload: null,
          pagination: false as const,
          logged: false as const,
        };
      }

      // Attempt to resend the SMS
      const sendResult = await sendSMS({
        phoneNumbers: [smsSent.recipient.phone],
        message: smsSent.message,
      });

      const isSuccess = sendResult.status === "complete" && sendResult.data[0]?.status === "success";

      if (isSuccess) {
        // Update the status to sent and remove the error
        await prisma.smsSent.update({
          where: { id: smsSentId },
          data: {
            status: "sent",
            updatedAt: new Date(),
          },
        });

        // Delete the old error record
        await prisma.sendingError.deleteMany({
          where: { smsSentId },
        });

        // Purge cache
        purgeCache([
          {
            model: "SmsSent",
            orgId: ctx.organization.organizationId,
            mode: "immediate" as const,
          },
        ]);

        // Log activity
        after(async () => {
          await logActivity({
            action: `Retried and successfully sent SMS to ${smsSent.recipient.phone}`,
            status: "SUCCEEDED",
            entityType: "Sms",
            metadata: { smsSentId, recipientPhone: smsSent.recipient.phone },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });

        return {
          success: true as const,
          message: "SMS resent successfully",
          payload: null,
          pagination: false as const,
          logged: true as const,
        };
      } else {
        // Update the error details
        const errorData = {
          code: sendResult.status === "error" ? sendResult.error_code : -1,
          clientMessage: sendResult.clientMessage,
          developerMessage: sendResult.developerMessage,
        };

        await prisma.sendingError.upsert({
          where: { smsSentId },
          update: errorData,
          create: {
            ...errorData,
            smsSentId,
          },
        });

        return {
          success: false as const,
          message: "Failed to resend SMS",
          payload: null,
          pagination: false as const,
          logged: true as const,
        };
      }
    } catch (error) {
      console.error("Error retrying SMS:", error);
      return {
        success: false as const,
        message: "An error occurred while retrying the SMS",
        payload: null,
        pagination: false as const,
        logged: true as const,
      };
    }
  });

export default retrySms;