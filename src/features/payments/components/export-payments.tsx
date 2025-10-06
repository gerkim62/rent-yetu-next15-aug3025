"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportPayments } from "../actions/export-payments";
import { formatDateTime } from "@/lib/format";

type ExportPaymentsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportPayments({ visibleData }: ExportPaymentsProps) {
  const getAllData = async () => {
    const result = await exportPayments();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message: result?.data?.message || "Failed to fetch payments for export",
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
      filename={`payments-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
