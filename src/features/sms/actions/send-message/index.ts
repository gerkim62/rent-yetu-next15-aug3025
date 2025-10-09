"use server";

import { getRecipients } from "@/features/sms/actions/send-message/helpers";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { messageInputSchema } from "../../schemas/message-schema";
import { sendSMS } from "@/services/sms";
import { prisma } from "@/lib/prisma";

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

    let sentCount = 0;

    for (const recipient of recipients) {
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
        sentCount++;
      }
    }

    return {
      success: true as const,
      message: `Messages sent to ${sentCount} / ${recipients.length} recipients`,
      payload: { count: sentCount },
      logged: true as const,
      pagination: false as const,
    };
  });

export default sendMessage;
