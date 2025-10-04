"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportProperties } from "../actions/export-properties";

export function ExportProperties() {
  const getData = async () => {
    const result = await exportProperties();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message:
          result?.data?.message || "Failed to fetch properties for export",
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
      filename={`properties-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
