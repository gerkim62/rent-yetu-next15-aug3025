"use client";

import { FilterBar } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";

export default function TenantsFilters() {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <SearchInput />
      <FilterBar
        filters={[
          {
            searchParam: "status",
            placeholder: "Status",
            options: [
              { label: "All", value: "all" },
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ],
          },
          {
            searchParam: "sort",
            placeholder: "Sort by",
            options: [
              { label: "Newest", value: "newest" },
              { label: "Oldest", value: "oldest" },
            ],
          },
        ]}
      />
    </div>
  );
}
