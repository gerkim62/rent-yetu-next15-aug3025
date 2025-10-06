"use client";

import ExportCSV from "@/shared/components/export-csv";
import { formatDateTime } from "@/lib/format";

interface ExportRentHistoryProps {
  visibleData: Array<Record<string, unknown>>;
  unitId: number;
  unitName: string;
}

export function ExportRentHistory({ visibleData, unitName }: ExportRentHistoryProps) {
  return (
    <ExportCSV
      variant="outline"
      size="sm"
      visibleData={visibleData}
      filename={`rent-history-${unitName
        .toLowerCase()
        .replace(/\s+/g, "-")}-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
