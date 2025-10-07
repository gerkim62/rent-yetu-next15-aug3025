"use client";

import { Textarea } from "@/components/ui/textarea";
import { TEMPLATE_VARIABLES, TemplateEvent, TemplatePlaceholder } from "@/features/sms/constants/template-variables";
import { useRef, type ComponentProps } from "react";
import { VariableBadgeList } from "./variable-badge-list";

interface MessageTextareaProps
  extends Omit<ComponentProps<typeof Textarea>, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  event: TemplateEvent
}

function getSmsLengthLimitMessage(text: string) {
  const GSM_7_REGEX =
    /^[\n\r -~€£¥èéùìòÇØøÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ!"#¤%&'()*+,\-./0-9:;<=>?@A-ZÄÖÑÜ§¿a-zäöñüà]*$/;
  const isGsm7 = GSM_7_REGEX.test(text);

  if (isGsm7) {
    return "SMS messages can have up to 160 characters. Longer messages will be split into multiple SMS.";
  } else {
    return "This message includes emojis or special characters, so the limit is 70 characters. Longer messages will be split into multiple SMS.";
  }
}

export function MessageTextarea({
  value,
  onChange,
  rows = 5,
  event,
  ...textareaProps
}: MessageTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertVariable = (variable: TemplatePlaceholder) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPosition = textarea.selectionStart || value.length;
    const textBefore = value.slice(0, cursorPosition);
    const textAfter = value.slice(cursorPosition);
    const newValue = `${textBefore}[${variable}]${textAfter}`;

    onChange(newValue);

    // Refocus and set cursor position after the inserted variable
    setTimeout(() => {
      textarea.focus();
      const newCursorPosition = cursorPosition + variable.length + 2; // +2 for brackets
      textarea.setSelectionRange(newCursorPosition, newCursorPosition);
    }, 0);
  };

  const placeholders: readonly TemplatePlaceholder[] = TEMPLATE_VARIABLES.find(
    (v) => v.event === event
  )?.placeholders || [];

  const lengthMessage = getSmsLengthLimitMessage(value);

  return (
    <div className="space-y-2">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        {...textareaProps}
      />
      <div className="flex flex-col items-start justify-between gap-2">
        <VariableBadgeList
          variables={placeholders}

          onInsert={insertVariable} />
        <p className="text-sm text-primary italic">{lengthMessage}</p>
      </div>
    </div>
  );
}