"use client";

import ExportCSV from "@/shared/components/export-csv";
import { formatDateTime } from "@/lib/format";

interface ExportPaymentHistoryProps {
    visibleData: Array<Record<string, unknown>>;
    chargeName: string;
    unitName: string;
}

export function ExportPaymentHistory({
    visibleData,
    chargeName,
    unitName,
}: ExportPaymentHistoryProps) {
    return (
        <ExportCSV
            variant="outline"
            size="sm"
            visibleData={visibleData}
            filename={`payment-history-${chargeName
                .toLowerCase()
                .replace(/\s+/g, "-")}-${unitName
                    .toLowerCase()
                    .replace(/\s+/g, "-")}-${formatDateTime(new Date()).replaceAll(
                        /\s/g,
                        "-"
                    )}.csv`}
        />
    );
}
