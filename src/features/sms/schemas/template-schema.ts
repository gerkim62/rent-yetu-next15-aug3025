import { z } from "zod";
import {
  TEMPLATE_PLACEHOLDERS,
  TEMPLATE_VARIABLES,
} from "@/features/sms/constants/template-variables";
import {
  validateTemplateContent,
  getSmsLengthLimitMessage,
} from "@/features/sms/utils";
import { TemplateEvent } from "@prisma/client";

// Common reusable schema parts
const nameSchema = z.string().min(1, "Template name is required");

// Build content validation schema
function buildContentSchema(event: TemplateEvent | null) {
  const allowedPlaceholders = event
    ? TEMPLATE_VARIABLES.find((v) => v.event === event)?.placeholders || []
    : TEMPLATE_PLACEHOLDERS;

  return z
    .string()
    .min(1, "Template content is required")
    .superRefine((content, ctx) => {
      // --- variables validation ---
      const isValid = validateTemplateContent({
        content,
        validVariables: allowedPlaceholders,
        shouldThrow: false,
      });

      if (!isValid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Template content contains invalid placeholders. Valid placeholders: ${allowedPlaceholders
            .map((v) => `[${v}]`)
            .join(", ")}`,
        });
      }

      // --- SMS length validation ---
      const { message, maxLength } = getSmsLengthLimitMessage(content);
      if (content.length > maxLength) {
        ctx.addIssue({
          code: "custom",
          message: `${message} (Current length: ${content.length}/${maxLength})`,
        });
      }
    });
}

// CREATE builder
export function buildCreateTemplateSchema(event: TemplateEvent) {
  return z.object({
    name: nameSchema,
    content: buildContentSchema(event),
  });
}

// UPDATE builder
export function buildUpdateTemplateSchema(event: TemplateEvent | null) {
  return z.object({
    id: z.number(),
    name: nameSchema,
    content: buildContentSchema(event),
  });
}

// Types
export type CreateTemplateInput = z.input<
  ReturnType<typeof buildCreateTemplateSchema>
>;
export type UpdateTemplateInput = z.infer<
  ReturnType<typeof buildUpdateTemplateSchema>
>;
