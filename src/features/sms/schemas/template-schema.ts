import {
  TEMPLATE_VARIABLES,
  TemplateEvent,
} from "@/features/sms/constants/template-variables";
import {
  validateTemplateContent,
  getSmsLengthLimitMessage,
} from "@/features/sms/utils";
import { z } from "zod";

export const newTemplateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  content: z.string().min(1, "Template content is required"),
});

export const updateTemplateSchema = z.object({
  id: z.number(),
  name: z.string().min(1, "Template name is required"),
  content: z.string().min(1, "Template content is required"),
});

export type CreateTemplateInput = z.input<typeof newTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;

export function createTemplateSchema({
  event,
  type,
}: {
  event: TemplateEvent;
  type: "create" | "update";
}) {
  const allowedPlaceholders =
    TEMPLATE_VARIABLES.find((v) => v.event === event)?.placeholders || [];

  let contentSchema = z
    .string()
    .min(1, "Template content is required")
    .refine((content) => {
      validateTemplateContent({
        content,
        validVariables: allowedPlaceholders,
        shouldThrow: false,
      }),
        {
          message: `Template content contains invalid placeholders.`,
        };

        
    });

  if (type === "update") {
    return updateTemplateSchema.extend({
      content: contentSchema,
    });
  }
  return newTemplateSchema.extend({
    content: contentSchema,
  });
}
