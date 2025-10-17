"use client";

import { FilterBar, FilterConfig } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";
import { isNonEmptyArray } from "@/types/utils";
import { ActivityStatus } from "@prisma/client";

interface Member {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
}

interface ActivityLogFiltersProps {
  uniqueEntityTypes: string[];
  members: Member[];
}

export function ActivityLogFilters({
  uniqueEntityTypes,
  members,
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

  const memberOptions = [
    { value: "unspecified", label: "All Members" },
    ...members.map((member) => ({
      value: member.userId,
      label: member.user.name || member.user.email,
    })),
  ];

  // Configure filters for FilterBar component
  const filterConfigs: FilterConfig<
    "status" | "entityType" | "userId",
    string
  >[] = [
    // no need for status filter for now since only showing succeeded logs. uncomment when or if needed
    // {
    //   searchParam: "status",
    //   placeholder: "Status",
    //   options: statusOptions,
    // },
    {
      searchParam: "entityType",
      placeholder: isNonEmptyArray(entityTypeOptions)
        ? "Select Entity"
        : "No Entities",
      options: isNonEmptyArray(entityTypeOptions)
        ? entityTypeOptions
        : ([{ value: "none", label: "No options" }] as const), // Fallback to ensure non-empty
    },
    {
      searchParam: "userId",
      placeholder: isNonEmptyArray(memberOptions)
        ? "Select Member"
        : "No Members",
      options: isNonEmptyArray(memberOptions)
        ? memberOptions
        : ([{ value: "none", label: "No options" }] as const), // Fallback to ensure non-empty
    },
  ];

  return (
    <div className="w-full space-y-3">
      <SearchInput />
      <FilterBar filters={filterConfigs} />
    </div>
  );
}
