"use client";

import ExportCSV from "@/shared/components/export-csv";
import { formatDateTime } from "@/lib/format";
import { exportDocuments } from "../actions/export-documents";

type ExportDocumentsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportDocuments({ visibleData }: ExportDocumentsProps) {
  const getAllData = async () => {
    const result = await exportDocuments();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message: result?.data?.message || "Failed to fetch documents for export",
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
      filename={`documents-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}