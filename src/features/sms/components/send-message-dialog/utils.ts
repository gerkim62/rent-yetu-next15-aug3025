import { MessageInput } from "@/features/sms/schemas/message-schema";
import { FormData } from "./schema/form-schema";

export function transformFormDataToMessageInput(data: FormData): MessageInput {
  let recipients;
  if (data.recipientMode === "single") {
    recipients = {
      type: "list" as const,
      recipients: [parseInt(data.selectedTenantId!)],
    };
  } else {
    if (data.selectionType === "manual") {
      recipients = {
        type: "list" as const,
        recipients: data.selectedTenantIds!.map((id) => parseInt(id)),
      };
    } else {
      let propertyId: number | "all";
      if (data.property === "all") {
        propertyId = "all";
      } else {
        propertyId = parseInt(data.property!);
      }

      recipients = {
        type: "filters" as const,
        filters: {
          propertyId,
          daysJoined: data.daysJoined ? parseInt(data.daysJoined) : undefined,
        },
      };
    }
  }

  return {
    recipients,
    template: data.message,
  };
}
