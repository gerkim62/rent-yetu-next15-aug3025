"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportExpenses } from "../actions/export-expenses";
import { formatDateTime } from "@/lib/format";

type ExportExpensesProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportExpenses({ visibleData }: ExportExpensesProps) {
  const getAllData = async () => {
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
      variant="outline"
      size="sm"
      getAllData={getAllData}
      visibleData={visibleData}
      filename={`expenses-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
