import { z } from "zod";

/**
 * Schema for email data validation
 */
export const sendEmailSchema = z
  .object({
    to: z.union([z.string().email(), z.array(z.string().email())]),
    subject: z.string().min(1, "Subject is required"),
    html: z.string().optional(),
    text: z.string().optional(),
    from: z.string().email().optional(),
    cc: z.union([z.string().email(), z.array(z.string().email())]).optional(),
    bcc: z.union([z.string().email(), z.array(z.string().email())]).optional(),
    attachments: z
      .array(
        z.object({
          filename: z.string(),
          content: z.string(),
          contentType: z.string().optional(),
        })
      )
      .optional(),
  })
  .refine((data) => data.html !== undefined || data.text !== undefined, {
    message: "Either html or text content must be provided",
    path: ["html"],
  });

export type SendEmailInput = z.infer<typeof sendEmailSchema>;
