import { z } from 'zod';

export const sendMessageSchema = z.object({
  recipientType: z.enum([
    'all-tenants',
    'tenants-with-arrears',
    'tenants-arrears-amount',
    'new-tenants',
    'active-tenants',
    'tenants-expiring-lease',
    'specific-property',
    'vacant-properties'
  ]),
  amountOperator: z.enum(['gt', 'lt', 'eq']).optional(),
  amount: z.string().optional(),
  messageType: z.enum(['template', 'custom']),
  selectedTemplate: z.string().optional(),
  customMessage: z.string().optional(),
  propertyId: z.string().optional(), // for specific-property
}).refine((data) => {
  if (data.messageType === 'template') {
    return data.selectedTemplate && data.selectedTemplate.length > 0;
  } else {
    return data.customMessage && data.customMessage.length > 0;
  }
}, {
  message: "Either a template must be selected or a custom message must be provided",
  path: ["messageType"],
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;