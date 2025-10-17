"use client";

import { Badge } from "@/components/ui/badge";
import { TemplatePlaceholder } from "@/features/sms/constants/template-variables";

interface VariableBadgeListProps {
  onInsert: (variable: TemplatePlaceholder) => void;
  variables: readonly TemplatePlaceholder[];
}

export function VariableBadgeList({
  onInsert,
  variables,
}: VariableBadgeListProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <span className="text-xs text-muted-foreground">Insert:</span>
      {variables.map((variable) => (
        <Badge
          key={variable}
          variant="outline"
          className="cursor-pointer hover:bg-accent text-xs py-0"
          onMouseDown={(e) => {
            // Prevent the badge from taking focus from the textarea
            e.preventDefault();
            onInsert(variable);
          }}
        >
          [{variable}]
        </Badge>
      ))}
    </div>
  );
}