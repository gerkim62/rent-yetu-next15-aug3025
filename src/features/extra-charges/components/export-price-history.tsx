"use client";

import ExportCSV from "@/shared/components/export-csv";
import { formatDateTime } from "@/lib/format";

interface ExportPriceHistoryProps {
    visibleData: Array<Record<string, unknown>>;
    unitName: string;
    chargeName: string;
}

export function ExportPriceHistory({ visibleData, unitName, chargeName }: ExportPriceHistoryProps) {
    return (
        <ExportCSV
            variant="outline"
            size="sm"
            visibleData={visibleData}
            filename={`price-history-${chargeName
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
