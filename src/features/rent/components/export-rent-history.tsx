"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportRentHistory } from "../actions/export-rent-history";

interface ExportRentHistoryProps {
  unitId: number;
  unitName: string;
}

export function ExportRentHistory({
  unitId,
  unitName,
}: ExportRentHistoryProps) {
  const getData = async () => {
    const result = await exportRentHistory({ unitId });

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message:
          result?.data?.message ||
          "Failed to fetch rent history for export",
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
      filename={`rent-history-${unitName.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.csv`}
      variant="ghost"
      size="sm"
    />
  );
}
