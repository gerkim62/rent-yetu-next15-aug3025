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
    const templateContent = getTemplateContent(parsedInput.template);
    const recipients = getRecipients(parsedInput.recipients, templateContent);
  });

export default sendMessage;
