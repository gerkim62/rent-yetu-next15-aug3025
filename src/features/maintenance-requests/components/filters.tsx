import { FilterBar, FilterOption } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";

const STATUS_OPTIONS = [
  { label: "All Status", value: "unspecified" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
] satisfies [FilterOption<string>, ...FilterOption<string>[]];

export default function MaintenanceRequestsFilters() {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <SearchInput />
      <FilterBar
        filters={[
          {
            searchParam: "status",
            placeholder: "Filter by status",
            options: STATUS_OPTIONS,
          },
        ]}
      />
    </div>
  );
}
