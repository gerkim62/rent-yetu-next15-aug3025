import "server-only";

interface SendSMSParams {
  phone: string;
  message: string;
}

export async function sendSMS({ phone, message }: SendSMSParams): Promise<{
  success: boolean;
  message: string;
}> {
  console.log("📱 SMS Service:");
  console.log(`  Phone: ${phone}`);
  console.log(`  Message: ${message}`);
  console.log("  Status: ✅ Logged (not sent - console mode)");

  return {
    success: true,
    message: "SMS sent successfully",
  };
}
