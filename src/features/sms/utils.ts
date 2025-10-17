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


// References:
//  - https://frightanic.com/software-development/regex-for-gsm-03-38-7bit-character-set/
//  - https://en.wikipedia.org/w/index.php?title=GSM_03.38&oldid=972147851#GSM_7-bit_default_alphabet_and_extension_table_of_3GPP_TS_23.038_/_GSM_03.38
const alphabet = new RegExp("^[A-Za-z0-9 \\r\\n@£$¥èéùìòÇØøÅå\u0394_\u03A6\u0393\u039B\u03A9\u03A0\u03A8\u03A3\u0398\u039EÆæßÉ!\"#$%&amp;'()*+,\\-./:;&lt;=&gt;?¡ÄÖÑÜ§¿äöñüà^{}\\\\\\[~\\]|\u20AC]*$");

export function isgsm7(s: string): boolean {
  return alphabet.test(s);
}



export function getInvalidGsm7Chars(s: string): string[] {
  const invalid: string[] = [];
  
  for (const char of s) {
    if (!alphabet.test(char) && !invalid.includes(char)) {
      invalid.push(char);
    }
  }
  
  return invalid;
}

// Combined function that returns both results
export function validateGsm7(s: string): { isValid: boolean; invalidChars: string[] } {
  const invalidChars = getInvalidGsm7Chars(s);

    // Debug: log character codes
  if (invalidChars.length > 0) {
    console.log('Invalid chars with codes:', invalidChars.map(c => 
      `${c} (U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')})`
    ));
  }
  
  return {
    isValid: invalidChars.length === 0,
    invalidChars
  };
}
