"use client";

import ExportCSV from "@/shared/components/export-csv";
import { formatDateTime } from "@/lib/format";

type ExportDocumentsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportDocuments({ visibleData }: ExportDocumentsProps) {
  const getAllData = async () => {
    // TODO: Implement export action when needed
    // For now, just return visible data
    return {
      success: true as const,
      data: visibleData,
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