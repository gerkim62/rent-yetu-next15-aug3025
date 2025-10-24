import { z } from "zod";

export const contactSalesSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters"),
  email: z
    .email("Please enter a valid email address"),
  company: z
    .string()
    .max(100, "Company name must be less than 100 characters")
    .optional(),
  phone: z
    .string()
    .max(20, "Phone number must be less than 20 characters")
    .optional(),
  message: z
    .string()
    .min(10, "Please provide at least 10 characters")
    .max(1000, "Message must be less than 1000 characters"),
});

export type ContactSalesInput = z.infer<typeof contactSalesSchema>;
