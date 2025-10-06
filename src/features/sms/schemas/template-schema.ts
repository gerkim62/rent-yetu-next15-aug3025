import { z } from 'zod';

export const createTemplateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  content: z.string().min(1, 'Template content is required'),
});

export const updateTemplateSchema = z.object({
  id: z.number(),
  name: z.string().min(1, 'Template name is required'),
  content: z.string().min(1, 'Template content is required'),
});

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;