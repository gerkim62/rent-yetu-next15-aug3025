import {
  DEFAULT_FROM_EMAIL,
  EMAIL_SEPARATOR_LENGTH,
  EMAIL_SERVICE_NAME,
} from "./constants";
import type { SendEmailInput } from "./schemas";

/**
 * Format email list for display
 */
function formatEmailList(emails: string | string[]): string {
  if (Array.isArray(emails)) {
    return emails.join(", ");
  }
  return emails;
}

/**
 * Log email details to console
 */
export function logEmail(data: SendEmailInput): void {
  const separator = "=".repeat(EMAIL_SEPARATOR_LENGTH);

  console.log(`\n${separator}`);
  console.log(`[${EMAIL_SERVICE_NAME}] Sending Email`);
  console.log(separator);
  console.log(`From: ${data.from ?? DEFAULT_FROM_EMAIL}`);
  console.log(`To: ${formatEmailList(data.to)}`);

  if (data.cc !== undefined) {
    console.log(`CC: ${formatEmailList(data.cc)}`);
  }

  if (data.bcc !== undefined) {
    console.log(`BCC: ${formatEmailList(data.bcc)}`);
  }

  console.log(`Subject: ${data.subject}`);
  console.log(separator);

  if (data.text !== undefined) {
    console.log("Text Content:");
    console.log(data.text);
  }

  if (data.html !== undefined) {
    console.log("HTML Content:");
    console.log(data.html);
  }

  if (data.attachments !== undefined && data.attachments.length > 0) {
    console.log(`\nAttachments (${data.attachments.length}):`);
    data.attachments.forEach((attachment, index) => {
      console.log(
        `  ${index + 1}. ${attachment.filename} (${
          attachment.contentType ?? "unknown type"
        })`
      );
    });
  }

  console.log(`${separator}\n`);
}
