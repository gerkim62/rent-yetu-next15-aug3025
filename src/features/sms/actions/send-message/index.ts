"use server";

import { getRecipients } from "@/features/sms/actions/send-message/helpers";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { messageInputSchema } from "../../schemas/message-schema";
import { sendSMS } from "@/services/sms";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";

export const sendMessage = actionClient
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .inputSchema(messageInputSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false as const,
        message: "You are not authorized to perform this action",
        logged: false as const,
        pagination: false as const,
      };
    }

    const recipients = await getRecipients(
      parsedInput,
      ctx.organization.organizationId
    );

    if (recipients.length === 0) {
      return {
        success: false as const,
        message: "No recipients found for the selected criteria",
        logged: false as const,
        pagination: false as const,
      };
    }

    // Send all messages in parallel
    const results = await Promise.allSettled(
      recipients.map(async (recipient) => {
        const sendResult = await sendSMS({
          phoneNumbers: [recipient.phoneNumber],
          message: recipient.message,
        });

        const isSuccess = sendResult.status === "complete" && sendResult.data[0]?.status === "success";

        const smsSent = await prisma.smsSent.create({
          data: {
            recipientId: parseInt(recipient.id),
            message: recipient.message,
            status: isSuccess ? "sent" : "failed",
            sentById: ctx.organization.userId,
            organizationId: ctx.organization.organizationId,
          },
        });

        if (!isSuccess) {
          await prisma.sendingError.create({
            data: {
              code: sendResult.status === "error" ? sendResult.error_code : -1,
              clientMessage: sendResult.clientMessage,
              developerMessage: sendResult.developerMessage,
              smsSentId: smsSent.id,
            },
          });
        }

        return isSuccess;
      })
    );

    // Count successful sends
    const sentCount = results.filter(
      (result) => result.status === "fulfilled" && result.value === true
    ).length;

    if (sentCount > 0) {
      purgeCache([
        {
          model: "SmsSent",
          orgId: ctx.organization.organizationId,
          mode: "immediate" as const,
        },
      ]);
      // Log activity for sent messages
      after(async () => {
        const actionDescription = `Sent ${sentCount} SMS message${
          sentCount === 1 ? "" : "s"
        } to ${recipients.length} recipient${
          recipients.length === 1 ? "" : "s"
        }`;
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "Sms",
          metadata: { count: sentCount, attempted: recipients.length },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
    }

    return {
      success: sentCount > 0,
      message: `Sent to ${sentCount} / ${recipients.length} recipients`,
      payload: { count: sentCount },
      logged: true as const,
      pagination: false as const,
    };
  });

export default sendMessage;