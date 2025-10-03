/**
 * Email service - Public API
 */

// Re-export main functionality
export { sendEmail } from "./send-email";

// Re-export types and schemas
export { sendEmailSchema, type SendEmailInput } from "./schemas";

// Re-export constants for external configuration if needed
export { EMAIL_SERVICE_NAME } from "./constants";
