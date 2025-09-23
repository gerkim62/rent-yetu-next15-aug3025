import { FilterBar, FilterConfig } from "@/shared/components/filter-bar";
import { isNonEmptyArray } from "@/types/utils";
import { ActivityStatus } from "@prisma/client";

interface ActivityLogFiltersProps {
  uniqueEntityTypes: string[];
}

export function ActivityLogFilters({
  uniqueEntityTypes,
}: ActivityLogFiltersProps) {
  const entityTypeOptions = [
    { value: "unspecified", label: "All Entities" },
    ...uniqueEntityTypes.map((type) => ({
      value: type,
      label: type,
    })),
  ];

  const statusOptions: FilterConfig<
    "status",
    ActivityStatus | "unspecified"
  >["options"] = [
    { value: "unspecified", label: "All Statuses" },
    { value: "SUCCEEDED", label: "Succeeded" },
    { value: "FAILED", label: "Failed" },
    { value: "UNAUTHORIZED", label: "Unauthorized" },
  ];

  if (statusOptions.length !== Object.values(ActivityStatus).length + 1) {
    throw new Error(
      "Not all ActivityStatus values are covered in statusOptions. In activity log filters"
    );
  }

  // Configure filters for FilterBar component
  const filterConfigs: FilterConfig<"status" | "entityType", string>[] = [
    {
      searchParam: "status",
      placeholder: "Status",
      options: statusOptions,
    },
    {
      searchParam: "entityType",
      placeholder: isNonEmptyArray(entityTypeOptions)
        ? "Select Entity"
        : "No Entities",
      options: isNonEmptyArray(entityTypeOptions)
        ? entityTypeOptions
        : ([{ value: "none", label: "No options" }] as const), // Fallback to ensure non-empty
    },
  ];

  return <FilterBar filters={filterConfigs} />;
}
