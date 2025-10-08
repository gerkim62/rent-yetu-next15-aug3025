import * as z from "zod";

// Tenant data type
export interface Tenant {
  id: string;
  name: string;
  unit: string;
  property: string;
  phone: string;
}

// Template data type
export interface Template {
  id: number;
  name: string;
  content: string;
}

export const formSchema = z.object({
  recipientMode: z.enum(["single", "multiple"]),
  selectedTenantId: z.string().optional(),
  selectionType: z.enum(["filter", "manual"]).optional(),
  property: z.string().optional(),
  arrearsOp: z.string().optional(),
  arrearsAmount: z.string().optional(),
  daysJoined: z.string().optional(),
  selectedTenantIds: z.array(z.string()).optional(),
  templateId: z.string().optional(),
  message: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message is too long"),
});

export type FormData = z.infer<typeof formSchema>;
