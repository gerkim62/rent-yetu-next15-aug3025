"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportRents } from "../actions/export-rents";

export function ExportRents() {
  const getData = async () => {
    const result = await exportRents();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message: result?.data?.message || "Failed to fetch rents for export",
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
      filename={`rents-current-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
