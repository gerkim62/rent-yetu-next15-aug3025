"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { sendMessageSchema } from "../schemas/message-schema";

export const getRecipients = actionClient
  .use(
    authorize({
      sms: ["read"],
    })
  )
  .inputSchema(sendMessageSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    try {
      // Import the getRecipients function from send-message.ts
      const { getRecipients: fetchRecipients } = await import("./send-message");

      // Use the same logic as send-message but just return recipients
      const recipients = await (fetchRecipients as any)(parsedInput, ctx.organization.organizationId);

      return {
        success: true,
        message: `Found ${recipients.length} recipient(s)`,
        logged: false,
        payload: recipients,
      } as const;
    } catch (error) {
      console.error("Error fetching recipients:", error);
      return {
        success: false,
        message: "Failed to fetch recipients",
        logged: false,
      } as const;
    }
  });

export default getRecipients;