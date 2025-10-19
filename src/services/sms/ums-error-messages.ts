export const umsErrorMessages: Record<
  number,
  { client: string; developer: string }
> = {
  1001: {
    client: "SMS service is not configured. Please contact support.",
    developer: "API key and App ID required.",
  },
  1002: {
    client: "SMS service is not configured. Please contact support.",
    developer: "Invalid credentials.",
  },
  1005: {
    client: "Message appears to be empty.",
    developer: "Message content required.",
  },
  2001: {
    client: "Failed to send SMS. Please try again shortly.",
    developer: "SMS sending failure.",
  },
};
