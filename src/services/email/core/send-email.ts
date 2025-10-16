import env from "@/env";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: env.GMAIL_USER,
    pass: env.GOOGLE_APP_PASSWORD,
  },
});

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const mailOptions = {
    from: env.GMAIL_USER,
    to,
    subject,
    html,
    text,
  };

  const res = await transporter.sendMail(mailOptions);

  return res;
}
