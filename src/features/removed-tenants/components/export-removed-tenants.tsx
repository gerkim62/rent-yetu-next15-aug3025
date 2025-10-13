"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportRemovedTenants } from "../actions/export-removed-tenants";
import { formatDateTime } from "@/lib/format";

type ExportRemovedTenantsProps = {
    visibleData: Array<Record<string, unknown>>;
};

export function ExportRemovedTenants({ visibleData }: ExportRemovedTenantsProps) {
    const getAllData = async () => {
        const result = await exportRemovedTenants();

        if (!result?.data?.success || !result.data.payload) {
            return {
                success: false as const,
                message: result?.data?.message || "Failed to fetch removed tenants for export",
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
            filename={`removed-tenants-${formatDateTime(new Date()).replaceAll(
                /\s/g,
                "-"
            )}.csv`}
        />
    );
}