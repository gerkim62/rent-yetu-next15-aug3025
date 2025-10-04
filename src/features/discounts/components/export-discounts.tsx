"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportDiscounts } from "../actions/export-discounts";

export function ExportDiscounts() {
  const getData = async () => {
    const result = await exportDiscounts();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message:
          result?.data?.message || "Failed to fetch discounts for export",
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
      filename={`discounts-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
