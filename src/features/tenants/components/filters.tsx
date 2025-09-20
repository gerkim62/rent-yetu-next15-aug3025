"use client";

import { FilterBar, FilterOption } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";
import { TenantFilters } from "../schemas/filters";
import { isNonEmptyArray } from "@/types/utils";

export default function TenantsFilters() {
  const withArrearsOptions: FilterOption<TenantFilters["withArrears"]>[] = [
    { label: "All Tenants", value: "unspecified" },
    { label: "With Arrears", value: "true" },
    { label: "Without Arrears", value: "false" },
  ];

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <SearchInput />
      <FilterBar
        filters={[
          {
            searchParam: "withArrears",
            placeholder: "Arrears Status",
            options: isNonEmptyArray(withArrearsOptions)
              ? withArrearsOptions
              : [{ label: "No options", value: "none" } as const], // Fallback which can never happen
          },
        ]}
      />
    </div>
  );
}
