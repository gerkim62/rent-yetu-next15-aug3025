"use server";

import { actionClient } from "@/lib/safe-action";
import { requestCallbackSchema } from "../schemas/request-callback";
import { sendEmail } from "@/services/email/core/send-email";

export const requestCallbackAction = actionClient
  .schema(requestCallbackSchema)
  .action(async ({ parsedInput }) => {
    const { name, email, phone, message } = parsedInput;

    // Send email notification
    await sendEmail({
      to: "support@rent-yetu.com", // Replace with actual support email
      subject: `Callback Request from ${name}`,
      html: `
        <h2>New Callback Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        ${message ? `<p><strong>Message:</strong> ${message}</p>` : ""}
      `,
      text: `
New Callback Request
Name: ${name}
Email: ${email}
Phone: ${phone}
${message ? `Message: ${message}` : ""}
      `,
    });

    return {
      success: true,
      message:
        "Callback request submitted successfully. We'll get back to you soon!",
      payload: null,
      pagination: false,
      logged: false,
    };
  });
