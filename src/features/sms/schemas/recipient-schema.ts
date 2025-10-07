import { z } from 'zod';

export const recipientSchema = z.object({
  id: z.number(),
  name: z.string(),
  phone: z.string(),
  arrears: z.number().optional(),
  propertyName: z.string().optional(),
  unitNumber: z.string().optional(),
});

export type Recipient = z.infer<typeof recipientSchema>;