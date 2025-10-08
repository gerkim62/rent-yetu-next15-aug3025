import { MessageInput } from "@/features/sms/schemas/message-schema";

type Recipient = {
  id: string;
  phoneNumber: string;
  message: string;
};
function getRecipients(messageInput: MessageInput, organizationId: string): Recipient[] {
  return [];
}

export { getRecipients };
