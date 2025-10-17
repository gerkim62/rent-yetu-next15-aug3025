import { z } from "zod";
import {
  TEMPLATE_PLACEHOLDERS,
  TEMPLATE_VARIABLES,
} from "@/features/sms/constants/template-variables";
import { validateGsm7, validateTemplateContent } from "@/features/sms/utils";
import { TemplateEvent } from "@prisma/client";

// Common reusable schema parts
const nameSchema = z.string().min(1, "Template name is required");

// Build content validation schema
export function buildContentSchema(event: TemplateEvent | null) {
  const allowedPlaceholders = event
    ? TEMPLATE_VARIABLES.find((v) => v.event === event)?.placeholders || []
    : TEMPLATE_PLACEHOLDERS;

  return z
    .string()
    .min(1, "Template content is required")
    .max(150, "Maximum 150 characters allowed")
    .refine(
      (content) =>
        validateTemplateContent({
          content,
          validVariables: allowedPlaceholders,
          shouldThrow: false,
        }),
      { message: "Template content contains invalid placeholders." }
    )
    .superRefine((content: string, ctx) => {
      const { isValid, invalidChars } = validateGsm7(content);
      if (!isValid) {
        ctx.addIssue({
          code: "custom",
          message:
            invalidChars.length > 0
              ? `Invalid characters found: ${invalidChars.join(", ")}`
              : "Do not include emojis or special characters",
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
