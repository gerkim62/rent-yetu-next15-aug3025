import { TemplatePlaceholder } from "@/features/sms/constants/template-variables";

export function validateTemplateContent({
  content,
  shouldThrow = false,
  validVariables,
}: {
  content: string;
  shouldThrow?: boolean;
  validVariables: readonly TemplatePlaceholder[];
}): boolean {
  // Extract all placeholders [VariableName] from the content
  const placeholderRegex = /\[([^\]]+)\]/g;
  const matches = [...content.matchAll(placeholderRegex)];

  if (matches.length === 0) {
    return true; // No placeholders to validate
  }

  const invalidPlaceholders: string[] = [];

  for (const match of matches) {
    const placeholder = match[1]; // The text inside [...]
    if (!placeholder) continue;

    // @ts-expect-error this is due to .includes not narrowing types correctly
    if (!validVariables.includes(placeholder)) {
      invalidPlaceholders.push(placeholder);
    }
  }

  if (invalidPlaceholders.length > 0) {
    const errorMessage = `Invalid template placeholders found: ${invalidPlaceholders
      .map((p) => `[${p}]`)
      .join(", ")}. Valid variables are: ${validVariables
      .map((v) => `[${v}]`)
      .join(", ")}`;

    if (shouldThrow) {
      throw new Error(errorMessage);
    }

    console.error(errorMessage);
    return false;
  }

  return true;
}
