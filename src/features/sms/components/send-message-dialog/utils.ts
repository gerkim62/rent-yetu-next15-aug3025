import { MessageInput } from "@/features/sms/schemas/message-schema";
import { FormData } from "./schema/form-schema";

export function transformFormDataToMessageInput(data: FormData): MessageInput {
  let recipients;
  if (data.recipientMode === "single") {
    recipients = {
      type: "list" as const,
      recipients: [data.selectedTenantId!],
    };
  } else {
    if (data.selectionType === "manual") {
      recipients = {
        type: "list" as const,
        recipients: data.selectedTenantIds!,
      };
    } else {
      recipients = {
        type: "filters" as const,
        filters: {
          propertyId: (data.property ?? "all") as number | "all",
          daysJoined: data.daysJoined,
        },
      };
    }
  }

  return {
    recipients,
    template: data.message,
  };
}
