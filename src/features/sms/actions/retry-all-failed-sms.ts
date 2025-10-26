"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { sendSMS } from "@/services/sms";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";

export const retryAllFailedSms = actionClient
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .action(async ({ ctx }) => {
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
      // Get all failed SMS messages for the organization
      const failedMessages = await prisma.smsSent.findMany({
        where: {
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

      if (failedMessages.length === 0) {
        return {
          success: false as const,
          message: "No failed messages to retry",
          payload: null,
          pagination: false as const,
          logged: false as const,
        };
      }

      // Retry all failed messages in parallel
      const results = await Promise.allSettled(
        failedMessages.map(async (smsSent) => {
          const sendResult = await sendSMS({
            phoneNumbers: [smsSent.recipient.phone],
            message: smsSent.message,
          });

          const isSuccess =
            sendResult.status === "complete" &&
            sendResult.data[0]?.status === "success";

          if (isSuccess) {
            // Update the status to sent and remove the error
            await prisma.smsSent.update({
              where: { id: smsSent.id },
              data: {
                status: "sent",
                updatedAt: new Date(),
              },
            });

            // Delete the old error record
            await prisma.sendingError.deleteMany({
              where: { smsSentId: smsSent.id },
            });

            return { id: smsSent.id, success: true };
          } else {
            // Update the error details
            const errorData = {
              code: sendResult.status === "error" ? sendResult.error_code : -1,
              clientMessage: sendResult.clientMessage,
              developerMessage: sendResult.developerMessage,
            };

            await prisma.sendingError.upsert({
              where: { smsSentId: smsSent.id },
              update: errorData,
              create: {
                ...errorData,
                smsSentId: smsSent.id,
              },
            });

            return { id: smsSent.id, success: false };
          }
        })
      );

      // Count successful retries
      const successfulRetries = results.filter(
        (result) =>
          result.status === "fulfilled" && result.value.success === true
      ).length;

      if (successfulRetries > 0) {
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
            action: `Retried ${successfulRetries} out of ${failedMessages.length} failed SMS messages`,
            status: "SUCCEEDED",
            entityType: "Sms",
            metadata: {
              successfulRetries,
              totalAttempted: failedMessages.length,
            },
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });
      }

      return {
        success: successfulRetries > 0,
        message: `Retried ${successfulRetries} out of ${failedMessages.length} failed messages`,
        payload: { successfulRetries, totalAttempted: failedMessages.length },
        pagination: false as const,
        logged: true as const,
      };
    } catch (error) {
      console.error("Error retrying all failed SMS:", error);
      return {
        success: false as const,
        message: "An error occurred while retrying failed SMS messages",
        payload: null,
        pagination: false as const,
        logged: true as const,
      };
    }
  });

export default retryAllFailedSms;
