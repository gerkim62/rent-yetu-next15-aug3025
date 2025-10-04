"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportExpenses } from "../actions/export-expenses";

export function ExportExpenses() {
  const getData = async () => {
    const result = await exportExpenses();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message: result?.data?.message || "Failed to fetch expenses for export",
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
      filename={`expenses-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
