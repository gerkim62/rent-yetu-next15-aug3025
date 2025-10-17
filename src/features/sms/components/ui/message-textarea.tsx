"use client";

import { Textarea } from "@/components/ui/textarea";
import {
  TEMPLATE_VARIABLES,
  TemplateEvent,
  TemplatePlaceholder,
} from "@/features/sms/constants/template-variables";
import { type ComponentProps } from "react";
import { VariableBadgeList } from "./variable-badge-list";

interface MessageTextareaProps
  extends Omit<ComponentProps<typeof Textarea>, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  event: TemplateEvent;
}

export function MessageTextarea({
  value,
  onChange,
  rows = 5,
  event,
  ...textareaProps
}: MessageTextareaProps) {
  const insertVariable = (variable: TemplatePlaceholder) => {
    console.log("Inserting variable:", variable);
    
    // Get the currently focused textarea element
    const activeElement = document.activeElement;
    const textarea = activeElement instanceof HTMLTextAreaElement ? activeElement : null;
    console.log("Active element:", textarea);
    
    if (!textarea || textarea.tagName !== "TEXTAREA") {
      // Fallback: insert at the end if textarea isn't focused
      const newValue = `${value}[${variable}]`;
      onChange(newValue);
      return;
    }

    // Get selection range
    const selectionStart = textarea.selectionStart ?? value.length;
    const selectionEnd = textarea.selectionEnd ?? value.length;
    const hasSelection = selectionStart !== selectionEnd;
    
    console.log("Selection start:", selectionStart);
    console.log("Selection end:", selectionEnd);
    console.log("Has selection:", hasSelection);

    // Replace selected text or insert at cursor
    const textBefore = value.slice(0, selectionStart);
    const textAfter = value.slice(selectionEnd);
    const newValue = `${textBefore}[${variable}]${textAfter}`;

    console.log("New textarea value:", newValue);
    console.log("Text before:", textBefore);
    console.log("Text after:", textAfter);
    if (hasSelection) {
      console.log("Replaced text:", value.slice(selectionStart, selectionEnd));
    }

    onChange(newValue);

    // Move caret after inserted variable
    requestAnimationFrame(() => {
      console.log("Moving caret");
      const newCursorPosition = selectionStart + variable.length + 2; // +2 for brackets
      textarea.setSelectionRange(newCursorPosition, newCursorPosition);
    });
  };

  const placeholders: readonly TemplatePlaceholder[] =
    TEMPLATE_VARIABLES.find((v) => v.event === event)?.placeholders || [];

  return (
    <div className="space-y-2">
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        {...textareaProps}
      />
      <div className="flex flex-col items-start justify-between gap-2">
        <VariableBadgeList variables={placeholders} onInsert={insertVariable} />
      </div>
    </div>
  );
}