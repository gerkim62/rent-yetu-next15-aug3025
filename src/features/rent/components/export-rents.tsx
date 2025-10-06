"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportRents } from "../actions/export-rents";
import { formatDateTime } from "@/lib/format";

type ExportRentsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportRents({ visibleData }: ExportRentsProps) {
  const getAllData = async () => {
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
      variant="outline"
      size="sm"
      getAllData={getAllData}
      visibleData={visibleData}
      filename={`rents-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
