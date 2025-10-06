"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportTenants } from "../actions/export-tenants";
import { formatDateTime } from "@/lib/format";

type ExportTenantsProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportTenants({ visibleData }: ExportTenantsProps) {
  const getAllData = async () => {
    const result = await exportTenants();

    if (!result?.data?.success || !result.data.payload) {
      return {
        success: false as const,
        message: result?.data?.message || "Failed to fetch tenants for export",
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
      filename={`tenants-${formatDateTime(new Date()).replaceAll(
        /\s/g,
        "-"
      )}.csv`}
    />
  );
}
