"use client";

import ExportCSV from "@/shared/components/export-csv";
// import { exportProperties } from "../actions/export-properties";

type ExportPropertiesProps = {
  visibleData: Array<Record<string, unknown>>;
};

export function ExportProperties({ visibleData }: ExportPropertiesProps) {
  // const getAllData = async () => {
  //   const result = await exportProperties();

  //   if (!result?.data?.success || !result.data.payload) {
  //     return {
  //       success: false as const,
  //       message:
  //         result?.data?.message || "Failed to fetch properties for export",
  //     };
  //   }

  //   return {
  //     success: true as const,
  //     data: result.data.payload,
  //   };
  // };

  return (
    <ExportCSV
      variant="outline"
      size="sm"
      visibleData={visibleData}
      filename={`properties-${new Date().toISOString().split("T")[0]}.csv`}
    />
  );
}
