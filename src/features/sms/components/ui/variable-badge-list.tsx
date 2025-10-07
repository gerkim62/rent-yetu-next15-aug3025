"use client";

import { Badge } from "@/components/ui/badge";
import { VariableType } from "../../types";

interface VariableBadgeListProps {
  variables?: VariableType[];
  onInsert: (variable: VariableType) => void;
}

export function VariableBadgeList({
  variables = [
    "TenantName",
    "TenantArrears",
    "PropertyName",
    "DueDate",
    "UnitNumber",
  ],
  onInsert,
}: VariableBadgeListProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <span className="text-xs text-muted-foreground">Insert:</span>
      {variables.map((variable) => (
        <Badge
          key={variable}
          variant="outline"
          className="cursor-pointer hover:bg-accent text-xs py-0"
          onClick={() => onInsert(variable)}
        >
          [{variable}]
        </Badge>
      ))}
    </div>
  );
}
