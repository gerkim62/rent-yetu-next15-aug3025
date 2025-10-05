"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { parseAsString, useQueryState, useQueryStates } from "nuqs";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";

export type FilterOption<OptionValue extends string = string> = {
  label: string;
  value: OptionValue;
};

export type FilterConfig<
  SearchParamKey extends string = string,
  OptionValue extends string = string
> = {
  searchParam: SearchParamKey;
  placeholder: string;
  options: [FilterOption<OptionValue>, ...FilterOption<OptionValue>[]];
};

type FilterBarProps<FilterOptions extends readonly FilterConfig[]> = {
  filters: FilterOptions;
};

/**
 * Build type like:
 * {
 *   [K in T[number]['searchParam']]: ReturnType<typeof parseAsString.withDefault>
 * }
 */
export function FilterBar<
  const FilterConfigArray extends readonly FilterConfig[]
>({ filters }: FilterBarProps<FilterConfigArray>) {
  const parsers = Object.fromEntries(
    filters.map((f) => [f.searchParam, parseAsString])
  );

  const [isTransitioning, startTransition] = useTransition();

  const [query, setQuery] = useQueryStates(parsers, {
    history: "replace",
    shallow: false,
    clearOnDefault: true,
    scroll: false,
    startTransition: startTransition,
  });

  const [, setPage] = useQueryState("page", {
    history: "replace",
    shallow: false,
  });

  return (
    <div className="relative flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
      {filters.map((filter) => (
        <Select
          key={filter.searchParam}
          value={query[filter.searchParam] || undefined}
          onValueChange={(val) => {
            setQuery({
              [filter.searchParam]: val,
            });
            setPage(null); // reset to first page on filter change
          }}
          disabled={isTransitioning}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder={filter.placeholder} />
          </SelectTrigger>
          <SelectContent>
            {filter.options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}

      {isTransitioning && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none backdrop-blur-sm rounded-md">
          <div className="flex items-center justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            <span className="ml-2 text-sm text-muted-foreground">
              Filtering...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
