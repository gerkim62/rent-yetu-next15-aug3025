"use server";

import { getRecipients } from "@/features/sms/actions/send-message/helpers";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { messageInputSchema } from "../../schemas/message-schema";
import { sendSMS } from "@/services/sms";
import { prisma } from "@/lib/prisma";
import { purgeCache } from "@/services/caching/utils";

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
          phone: recipient.phoneNumber,
          message: recipient.message,
        });

        if (sendResult.success) {
          await prisma.smsSent.create({
            data: {
              recipientId: parseInt(recipient.id),
              message: recipient.message,
              sentById: ctx.organization.userId,
              organizationId: ctx.organization.organizationId,
            },
          });
          return true;
        }
        return false;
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
        },
      ]);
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