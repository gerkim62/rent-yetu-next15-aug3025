import { MessageInput } from "@/features/sms/schemas/message-schema";
import { FormData } from "./schema/form-schema";

const ALL_PROPERTIES = "all" as const;

export function transformFormDataToMessageInput(data: FormData): MessageInput {
  let recipients;
  if (data.recipientMode === "single") {
    recipients = {
      type: "list" as const,
      recipients: [data.selectedTenantId],
    };
  } else {
    if (data.selectionType === "manual") {
      if (!data.selectedTenantIds) {
        throw new Error("Invalid data: selectedTenantIds is required for manual selection");
      }
      recipients = {
        type: "list" as const,
        recipients: data.selectedTenantIds,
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
