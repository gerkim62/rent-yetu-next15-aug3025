import { env } from "@/env";
import { umsErrorMessages } from "@/services/sms/ums-error-messages";
import {
  UmsSmsResponse,
  umsSmsResponseSchema,
} from "@/services/sms/ums-schema";
import "server-only";

interface SendSMSParams {
  phoneNumbers: string[];
  message: string;
}

export async function sendSMS({
  phoneNumbers,
  message,
}: SendSMSParams): Promise<
  UmsSmsResponse & {
    clientMessage: string;
    developerMessage: string;
  }
> {
  try {
    const response = await fetch(
      "https://comms.umeskiasoftwares.com/api/v1/sms/send",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_key: env.UMS_API_KEY,
          app_id: env.UMS_APP_ID,
          sender_id: env.UMS_SENDER_ID,
          message: message,
          phone: phoneNumbers.join(","),
        }),
      }
    );

    const data = await response.json();

    console.log("UMS SMS service response:", data);

    const parseResult = umsSmsResponseSchema.safeParse(data);

    if (parseResult.success) {
      if (parseResult.data.status === "complete") {
        return {
          ...parseResult.data,
          clientMessage: "SMS sent successfully",
          developerMessage:
            "Response from UMS SMS service: " + JSON.stringify(data),
        };
      }

      const umsErrorMessage = umsErrorMessages[parseResult.data.error_code];
      return {
        ...parseResult.data,
        clientMessage: umsErrorMessage?.client || parseResult.data.message,
        developerMessage:
          "Response from UMS SMS service: " +
          JSON.stringify(data) +
          umsErrorMessage?.developer,
      };
    } else {
      console.error("Invalid SMS service response:", data);
      return {
        status: "error",
        error_code: -1,
        message: "Invalid response from SMS service",
        clientMessage: "Failed to send SMS due to an internal error",
        developerMessage:
          "Invalid response from UMS SMS service: " + JSON.stringify(data),
      };
    }
  } catch (error) {
    console.error("SMS sending error:", error);
    return {
      status: "error",
      error_code: -1,
      message: "Failed to send SMS due to an internal error",
      clientMessage: "Failed to send SMS due to an internal error",
      developerMessage: "SMS sending exception: " + JSON.stringify(error),
    };
  }
}
