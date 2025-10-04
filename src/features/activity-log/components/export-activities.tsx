"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportActivities } from "../actions/export-activities";

export function ExportActivities() {
  const getData = async () => {
    const result = await exportActivities();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message:
          result?.data?.message || "Failed to fetch activities for export",
      };
    }

    return {
      success: true as const,
      data: result.data.payload,
    };
  };

  return (
    <ExportCSV
      getData={getData}
      filename={`activity-log-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
