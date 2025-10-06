"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportDiscounts } from "../actions/export-discounts";
import { formatDateTime } from "@/lib/format";

type ExportDiscountsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportDiscounts({ visibleData }: ExportDiscountsProps) {
  const getAllData = async () => {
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
      variant="outline"
      size="sm"
      getAllData={getAllData}
      visibleData={visibleData}
      filename={`discounts-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
