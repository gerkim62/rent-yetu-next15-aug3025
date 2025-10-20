import { z } from "zod";

export const requestCallbackSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required").max(20, "Phone number is too long"),
  message: z.string().max(500, "Message is too long").optional(),
});

export type RequestCallbackInput = z.infer<typeof requestCallbackSchema>;