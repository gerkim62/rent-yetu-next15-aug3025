"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterConfig {
  label: string;
  key: string;
  options: FilterOption[];
  placeholder?: string;
  value?: string;
  onValueChange: (value: string) => void;
}

interface DynamicFiltersProps {
  filters: FilterConfig[];
}

export function DynamicFilters({ filters }: DynamicFiltersProps) {
  const hasActiveFilters = filters.some(
    (filter) => filter.value && filter.value !== "" && filter.value !== "all"
  );
  const activeFiltersCount = filters.filter(
    (filter) => filter.value && filter.value !== "" && filter.value !== "all"
  ).length;

  const clearAllFilters = () => {
    filters.forEach((filter) => {
      if (filter.value && filter.value !== "" && filter.value !== "all") {
        filter.onValueChange("all");
      }
    });
  };

  return (
    <Card>
      <CardContent className="pt-4 space-y-3">
        {/* Filter Controls */}
        <div className="flex flex-wrap items-end gap-3">
          {filters.map((filter) => (
            <div key={filter.key} className="space-y-0.5 w-[180px]">
              <label className="text-xs font-medium text-muted-foreground">
                {filter.label}
              </label>
              <Select
                value={filter.value || "all"}
                onValueChange={filter.onValueChange}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue
                    placeholder={
                      filter.placeholder || `Select ${filter.label.toLowerCase()}`
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-medium text-sm">
                    All {filter.label.toLowerCase()}s
                  </SelectItem>
                  {filter.options.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="text-sm"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        {/* Active Filters Section */}
        {hasActiveFilters && (
          <div className="bg-muted/40 rounded-md p-2 border space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Active filters
                </span>
                <Badge variant="outline" className="text-[10px] h-4 px-1">
                  {activeFiltersCount}
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="h-auto px-2 py-1 text-[11px]"
              >
                Clear all
              </Button>
            </div>
            <div className="flex flex-wrap gap-1">
              {filters
                .filter(
                  (filter) =>
                    filter.value &&
                    filter.value !== "" &&
                    filter.value !== "all"
                )
                .map((filter) => {
                  const selectedOption = filter.options.find(
                    (opt) => opt.value === filter.value
                  );
                  return (
                    <Badge
                      key={filter.key}
                      variant="secondary"
                      className="gap-1 py-0.5 px-1.5 text-[11px] h-5"
                    >
                      <span className="font-medium">{filter.label}:</span>
                      <span>{selectedOption?.label || filter.value}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-3.5 w-3.5 p-0 ml-0.5 hover:bg-muted rounded-full"
                        onClick={() => filter.onValueChange("all")}
                      >
                        <X className="h-2.5 w-2.5" />
                      </Button>
                    </Badge>
                  );
                })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
