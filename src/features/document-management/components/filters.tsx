"use client";

import { FilterBar, FilterOption } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";
import type { DocumentsFilters } from "../schemas/filters";
import { isNonEmptyArray } from "@/types/utils";

interface DocumentsFiltersProps {
  tenantOptions?: Array<{ id: number; label: string }>;
}

export default function DocumentsFilters({ tenantOptions = [] }: DocumentsFiltersProps) {
  const tenantFilterOptions: FilterOption<string>[] = [
    { label: "All Tenants", value: "all" },
    ...tenantOptions.map(tenant => ({
      label: tenant.label,
      value: tenant.id.toString(),
    })),
  ];

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <SearchInput placeholder="Search documents, tenants..." />
      <FilterBar
        filters={[
          {
            searchParam: "tenantId",
            placeholder: "Filter by Tenant",
            options: isNonEmptyArray(tenantFilterOptions)
              ? tenantFilterOptions
              : [{ label: "No tenants", value: "none" }],
          },
        ]}
      />
    </div>
  );
}