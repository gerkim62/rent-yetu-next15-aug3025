"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportUnits } from "../actions/export-units";
import { formatDateTime } from "@/lib/format";

type ExportUnitsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportUnits({ visibleData }: ExportUnitsProps) {
  const getAllData = async () => {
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
      variant="outline"
      size="sm"
      getAllData={getAllData}
      visibleData={visibleData}
      filename={`units-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
