import "server-only";
import { env } from "@/env";
import { z } from "zod";

interface SendSMSParams {
  phoneNumbers: string[];
  message: string;
}

const smsResponseSchema = z.object({
  status: z.string(),
  message: z.string().optional(),
});

export async function sendSMS({
  phoneNumbers,
  message,
}: SendSMSParams): Promise<{
  success: boolean;
  message: string;
}> {
  if (!env.UMS_API_KEY || !env.UMS_APP_ID) {
    return {
      success: false,
      message: "SMS API credentials not configured",
    };
  }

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
          message,
          phone: phoneNumbers.join(","),
        }),
      }
    );

    const data = await response.json();

    const parseResult = smsResponseSchema.safeParse(data);
    if (parseResult.success) {
      const { status, message: responseMessage } = parseResult.data;
      if (status === "complete") {
        return {
          success: true,
          message: "SMS sent successfully",
        };
      } else {
        return {
          success: false,
          message: responseMessage || "Failed to send SMS",
        };
      }
    } else {
      return {
        success: false,
        message: "Invalid response from SMS API",
      };
    }
  } catch (error) {
    console.error("SMS sending error:", error);
    return {
      success: false,
      message: "Failed to send SMS due to network error",
    };
  }
}
