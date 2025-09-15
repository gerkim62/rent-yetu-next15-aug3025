"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Label } from "@/components/ui/label";

interface PropertySelectorProps {
  initialProperties: any[];
  value?: number | null;
  onValueChange?: (propertyId: number | null) => void;
}

export function PropertySelector({
  initialProperties,
  value,
  onValueChange,
}: PropertySelectorProps) {
  const [selectedValue, setSelectedValue] = useState<string>(
    value?.toString() || ""
  );

  const handleValueChange = (val: string) => {
    setSelectedValue(val);
    const numVal = val ? parseInt(val) : null;
    onValueChange?.(numVal);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="property">Select Property</Label>
      <Select value={selectedValue} onValueChange={handleValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a property" />
        </SelectTrigger>
        <SelectContent>
          {initialProperties.map((property) => (
            <SelectItem key={property.id} value={property.id.toString()}>
              {property.name} - {property.location}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
