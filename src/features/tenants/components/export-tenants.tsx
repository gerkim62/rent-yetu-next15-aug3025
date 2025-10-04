"use client";

import ExportCSV from "@/shared/components/export-csv";
import { exportTenants } from "../actions/export-tenants";

export function ExportTenants() {
  const getData = async () => {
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
      getData={getData}
      filename={`tenants-${new Date().toISOString().split("T")[0]}.csv`}
      variant="outline"
      size="sm"
    />
  );
}
