"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportActivities } from "../actions/export-activities";
import { formatDateTime } from "@/lib/format";

type ExportActivitiesProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportActivities({ visibleData }: ExportActivitiesProps) {
  const getAllData = async () => {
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
      variant="outline"
      size="sm"
      getAllData={getAllData}
      visibleData={visibleData}
      filename={`activities-${formatDateTime(new Date()).replaceAll(/\s/g, "-")}.csv`}
    />
  );
}
