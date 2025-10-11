import { EMAIL_SIMULATION_DELAY_MS } from "./constants";
import { logEmail } from "./logger";
import { sendEmailSchema, type SendEmailInput } from "./schemas";

/**
 * Send an email (currently logs to console)
 * @param input - Email data to send
 * @returns Promise that resolves when email is "sent"
 */
export async function sendEmail(input: SendEmailInput): Promise<void> {
  // Validate input
  const validatedData = sendEmailSchema.parse(input);

  // Log email details to console
  logEmail(validatedData);

  // Simulate async operation
  await new Promise((resolve) => {
    setTimeout(resolve, EMAIL_SIMULATION_DELAY_MS);
  });
}
