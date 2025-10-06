"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportMaintenanceRequests } from "../actions/export-maintenance-requests";
import { formatDateTime } from "@/lib/format";

type ExportMaintenanceRequestsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportMaintenanceRequests({ visibleData }: ExportMaintenanceRequestsProps) {
  const getAllData = async () => {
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
      variant="outline"
      size="sm"
      getAllData={getAllData}
      visibleData={visibleData}
      filename={`maintenance-requests-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
