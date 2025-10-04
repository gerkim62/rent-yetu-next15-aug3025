"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportMaintenanceRequests } from "../actions/export-maintenance-requests";

export function ExportMaintenanceRequests() {
  const getData = async () => {
    const result = await exportMaintenanceRequests();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message:
          result?.data?.message ||
          "Failed to fetch maintenance requests for export",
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
      filename={`maintenance-requests-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
