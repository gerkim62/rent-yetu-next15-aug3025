"use client";

import { Textarea } from "@/components/ui/textarea";
import { useRef, forwardRef, useImperativeHandle, type ComponentProps } from "react";
import type { VariableType } from "../types";
import { VariableBadgeList } from "./variable-badge-list";

interface MessageTextareaProps extends Omit<ComponentProps<typeof Textarea>, 'ref' | 'value' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

export interface MessageTextareaRef {
  focus: () => void;
  insertVariable: (variable: VariableType) => void;
}

export const MessageTextarea = forwardRef<MessageTextareaRef, MessageTextareaProps>(
  ({ value, onChange, rows = 5, ...textareaProps }, ref) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const insertVariable = (variable: VariableType) => {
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

    useImperativeHandle(ref, () => ({
      focus: () => textareaRef.current?.focus(),
      insertVariable,
    }));

    return (
      <div className="space-y-2">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          {...textareaProps}
        />
        <VariableBadgeList onInsert={insertVariable} />
      </div>
    );
  }
);

MessageTextarea.displayName = "MessageInput";