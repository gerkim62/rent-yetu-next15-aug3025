"use server";

import { actionClient } from "@/lib/safe-action";
import { contactSalesSchema } from "@/shared/schemas/contact-sales";
import { sendEmail } from "@/services/email/core/send-email";
import { app } from "@/shared/constants/app";

export const contactSalesAction = actionClient
  .schema(contactSalesSchema)
  .action(async ({ parsedInput }) => {
    const { name, email, company, phone, message } = parsedInput;

    // Send email notification
    await sendEmail({
      to: app.contact.emails.support,
      subject: `Contact Sales Inquiry from ${name}`,
      html: `
        <h2>New Contact Sales Inquiry</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${company ? `<p><strong>Company:</strong> ${company}</p>` : ""}
        ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ""}
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, "<br>")}</p>
      `,
      text: `
New Contact Sales Inquiry
Name: ${name}
Email: ${email}
${company ? `Company: ${company}` : ""}
${phone ? `Phone: ${phone}` : ""}
Message:
${message}
      `,
    });

    return {
      success: true,
      message:
        "Thank you for your inquiry! Our sales team will get back to you soon.",
      payload: null,
      pagination: false,
      logged: false,
    };
  });
