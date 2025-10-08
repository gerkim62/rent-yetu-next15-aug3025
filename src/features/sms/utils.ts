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


export function getSmsLengthLimitMessage(text: string) {
  const GSM_7_REGEX =
    /^[\n\r -~€£¥èéùìòÇØøÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ!"#¤%&'()*+,\-./0-9:;<=>?@A-ZÄÖÑÜ§¿a-zäöñüà]*$/;
  const isGsm7 = GSM_7_REGEX.test(text);

  if (isGsm7) {
    return {
      message:
        "SMS messages can have up to 160 characters. Longer messages will be split into multiple SMS.",
      minLength: 1,
      maxLength: 160,
    };
  } else {
    return {
      message:
        "This message includes emojis or special characters, so the limit is 70 characters. Longer messages will be split into multiple SMS.",
      minLength: 1,
      maxLength: 70,
    };
  }
}
