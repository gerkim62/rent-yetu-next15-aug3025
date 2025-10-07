import "server-only";

interface SendSMSParams {
  to: string;
  message: string;
}

export async function sendSMS({ to, message }: SendSMSParams): Promise<{
  success: boolean;
  message: string;
}> {
  console.log("📱 SMS Service:");
  console.log(`  To: ${to}`);
  console.log(`  Message: ${message}`);
  console.log("  Status: ✅ Logged (not sent - console mode)");

  return {
    success: true,
    message: "SMS sent successfully",
  };
}
