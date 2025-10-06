"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportRentHistory } from "../actions/export-rent-history";
import { formatDateTime } from "@/lib/format";

interface ExportRentHistoryProps {
  visibleData: Array<Record<string, unknown>>;
  unitId: number;
  unitName: string;
}

export function ExportRentHistory({
  visibleData,
  unitId,
  unitName,
}: ExportRentHistoryProps) {
  const getAllData = async () => {
    const result = await exportRentHistory({ unitId });

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message:
          result?.data?.message || "Failed to fetch rent history for export",
      };
    }

    return {
      success: true as const,
      data: result.data.payload,
    };
  };

  return (
    <ExportCSV
      variant="ghost"
      size="sm"
      getAllData={getAllData}
      visibleData={visibleData}
      filename={`rent-history-${unitName
        .toLowerCase()
        .replace(/\s+/g, "-")}-${formatDateTime(new Date()).replaceAll(
        /\s/,
        "-"
      )}.csv`}
    />
  );
}
