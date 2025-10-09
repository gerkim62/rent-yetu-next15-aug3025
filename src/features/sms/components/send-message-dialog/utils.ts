import { MessageInput } from "@/features/sms/schemas/message-schema";
import { FormData } from "./schema/form-schema";

const ALL_PROPERTIES = "all" as const;

export function transformFormDataToMessageInput(data: FormData): MessageInput {
  let recipients;
  if (data.recipientMode === "single" && data.selectedTenantId) {
    recipients = {
      type: "list" as const,
      recipients: [data.selectedTenantId],
    };
  } else {
    if (data.selectionType === "manual") {
      const ids = data.selectedTenantIds;
      if (!ids || ids.length === 0) {
        throw new Error(
          "Invalid data: selectedTenantIds is required for manual selection"
        );
      }
      recipients = {
        type: "list" as const,
        recipients: ids,
      };
    } else {
      recipients = {
        type: "filters" as const,
        filters: {
          propertyId: data.property ?? ALL_PROPERTIES,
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
