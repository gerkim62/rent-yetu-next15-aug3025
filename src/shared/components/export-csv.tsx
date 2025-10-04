"use client";

import { ComponentProps, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type ExportableData = Record<string, unknown>;

type Props = {
  filename: string;
  onExported?: () => void;
  onError?: (error: Error) => void;
} & (
  | { data: ExportableData[]; getData?: never }
  | { data?: never; getData: () => Promise<ExportableData[]> }
) &
  Omit<ComponentProps<typeof Button>, "onClick" | "children">;

export default function ExportCSV({
  data,
  getData,
  filename,
  onExported,
  onError,
  ...buttonProps
}: Props) {
  const [isLoading, setIsLoading] = useState(false);

  const convertToCSV = (data: ExportableData[]): string => {
    if (data.length === 0) return "";

    const firstRow = data[0];
    if (!firstRow) return "";

    const headers = Object.keys(firstRow);
    const csvHeaders = headers.join(",");

    const csvRows = data.map((row) => {
      return headers
        .map((header) => {
          const cell = row[header];

          // Handle null/undefined
          if (cell === null || cell === undefined) return "";

          // Convert to string and escape quotes
          const cellStr = String(cell).replace(/"/g, '""');

          // Wrap in quotes if contains comma, newline, or quote
          if (
            cellStr.includes(",") ||
            cellStr.includes("\n") ||
            cellStr.includes('"')
          ) {
            return `"${cellStr}"`;
          }

          return cellStr;
        })
        .join(",");
    });

    return [csvHeaders, ...csvRows].join("\n");
  };

  const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      filename.endsWith(".csv") ? filename : `${filename}.csv`
    );
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    setIsLoading(true);

    try {
      let exportData: ExportableData[];

      if (data) {
        exportData = data;
      } else if (getData) {
        exportData = await getData();
      } else {
        throw new Error("No data or getData function provided");
      }

      if (exportData.length === 0) {
        toast.error("No data to export", {
          description: "There is no data available to export.",
        });
        return;
      }

      const csvContent = convertToCSV(exportData);
      downloadCSV(csvContent, filename);

      toast.success("Export successful", {
        description: `${exportData.length} rows exported to ${filename}`,
      });

      onExported?.();
    } catch (error) {
      const err = error instanceof Error ? error : new Error("Export failed");

      toast.error("Export failed", {
        description: err.message,
      });

      onError?.(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      {...buttonProps}
      onClick={handleExport}
      disabled={isLoading || buttonProps.disabled}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Exporting...
        </>
      ) : (
        <>
          <Download className="h-4 w-4" />
          Export CSV
        </>
      )}
    </Button>
  );
}
