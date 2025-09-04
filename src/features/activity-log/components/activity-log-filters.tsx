"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DynamicFilters,
  FilterConfig,
} from "@/features/shared/components/dynamic-filters";
import { Filter } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

interface ActivityLogFiltersProps {
  uniqueEntityTypes: string[];
}

export function ActivityLogFilters({
  uniqueEntityTypes,
}: ActivityLogFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statusFilter = searchParams.get("status") || "all";
  const entityTypeFilter = searchParams.get("entityType") || "all";

  const createQueryString = useCallback(
    (params: Record<string, string | null>) => {
      const newSearchParams = new URLSearchParams(searchParams.toString());

      Object.entries(params).forEach(([key, value]) => {
        if (value === null || value === "" || value === "all") {
          newSearchParams.delete(key);
        } else {
          newSearchParams.set(key, value);
        }
      });

      // Reset to page 1 when filters change
      newSearchParams.delete("page");

      return newSearchParams.toString();
    },
    [searchParams]
  );

  const handleStatusChange = (value: string) => {
    const actualValue = value === "all" ? "" : value;
    const queryString = createQueryString({ status: actualValue });
    router.push(`?${queryString}`);
  };

  const handleEntityTypeChange = (value: string) => {
    const actualValue = value === "all" ? "" : value;
    const queryString = createQueryString({ entityType: actualValue });
    router.push(`?${queryString}`);
  };

  const handleClearFilters = () => {
    router.push("/activity-log");
  };

  // Configure filters for DynamicFilters component
  const filterConfigs: FilterConfig[] = [
    {
      label: "Status",
      key: "status",
      value: statusFilter,
      options: [
        { value: "SUCCEEDED", label: "Succeeded" },
        { value: "FAILED", label: "Failed" },
        { value: "UNAUTHORIZED", label: "Unauthorized" },
      ],
      onValueChange: handleStatusChange,
      placeholder: "Filter by status",
    },
    {
      label: "Entity Type",
      key: "entityType",
      value: entityTypeFilter,
      options: uniqueEntityTypes.map((type) => ({
        value: type,
        label: type,
      })),
      onValueChange: handleEntityTypeChange,
      placeholder: "Filter by entity type",
    },
  ];

  return (
    <DynamicFilters
      filters={filterConfigs}
      onClearAll={handleClearFilters}
      showClearAll={true}
    />
  );
}
