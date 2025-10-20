"use server";

import { actionClient } from "@/lib/safe-action";
import { requestCallbackSchema } from "../schemas/request-callback";
import { sendEmail } from "@/services/email/core/send-email";
import { prisma } from "@/lib/prisma";
import { app } from "@/shared/constants/app";

export const requestCallbackAction = actionClient
  .schema(requestCallbackSchema)
  .action(async ({ parsedInput }) => {
    const { name, email, phone, message } = parsedInput;

    // Save callback request to database
    const callbackRequest = await prisma.callbackRequest.create({
      data: {
        name,
        email,
        phone,
        message,
      },
    });

    // Send email notification
    await sendEmail({
      to: app.contact.emails.support,
      subject: `Callback Request from ${name}`,
      html: `
        <h2>New Callback Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        ${message ? `<p><strong>Message:</strong> ${message}</p>` : ""}
        <p><strong>Request ID:</strong> ${callbackRequest.id}</p>
      `,
      text: `
New Callback Request
Name: ${name}
Email: ${email}
Phone: ${phone}
${message ? `Message: ${message}` : ""}
Request ID: ${callbackRequest.id}
      `,
    });

    return {
      success: true,
      message:
        "Callback request submitted successfully. We'll get back to you soon!",
      payload: { requestId: callbackRequest.id },
      pagination: false,
      logged: false,
    };
  });
