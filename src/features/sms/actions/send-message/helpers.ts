import { RecipientsInput } from "@/features/sms/schemas/message-schema";


function getTemplateContent(template: string) {
  return "example";
}

type Recipient = {
  id: string;
  phoneNumber: string;
  message: string;
};
function getRecipients(
  recipientsInput: RecipientsInput,
  template: string
): Recipient[] {
  return [];
}

export { getRecipients, getTemplateContent };
