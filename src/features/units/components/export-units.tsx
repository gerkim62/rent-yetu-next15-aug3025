"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportUnits } from "../actions/export-units";

export function ExportUnits() {
  const getData = async () => {
    const result = await exportUnits();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message: result?.data?.message || "Failed to fetch units for export",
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
      filename={`units-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
