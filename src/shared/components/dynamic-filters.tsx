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
  variant?: "card" | "inline";
  className?: string;
}

export function DynamicFilters({
  filters,
  variant = "card",
  className,
}: DynamicFiltersProps) {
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

  const content = (
    <div
      className={"space-y-2 " + (variant === "inline" ? className || "" : "")}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-end gap-3 flex-1">
          {filters.map((filter) => (
            <div
              key={filter.key}
              className="space-y-0.5 w-[150px] sm:w-[170px]"
            >
              <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                {filter.label}
              </label>
              <Select
                value={filter.value || "all"}
                onValueChange={filter.onValueChange}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue
                    placeholder={
                      filter.placeholder ||
                      `Select ${filter.label.toLowerCase()}`
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-medium text-xs">
                    All {filter.label.toLowerCase()}s
                  </SelectItem>
                  {filter.options.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="text-xs"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 self-start lg:self-end">
          {hasActiveFilters && (
            <Badge
              variant="outline"
              className="h-5 px-1.5 text-[10px] font-medium tracking-wide"
            >
              {activeFiltersCount} active
            </Badge>
          )}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-8 px-2 text-xs"
            >
              Reset
            </Button>
          )}
        </div>
      </div>
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-border/60 mt-1">
          {filters
            .filter(
              (filter) =>
                filter.value && filter.value !== "" && filter.value !== "all"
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
      )}
    </div>
  );

  if (variant === "inline") {
    return content;
  }

  return (
    <Card className="border-dashed bg-muted/20 shadow-none">
      <CardContent className="pt-4 pb-3 px-4">{content}</CardContent>
    </Card>
  );
}
