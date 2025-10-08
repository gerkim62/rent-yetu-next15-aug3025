"use server";

import {
  getRecipients,
  getTemplateContent,
} from "@/features/sms/actions/send-message/helpers";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { messageInputSchema } from "../../schemas/message-schema";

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

    const recipients = getRecipients(
      parsedInput,
      ctx.organization.organizationId
    );
  });

export default sendMessage;
