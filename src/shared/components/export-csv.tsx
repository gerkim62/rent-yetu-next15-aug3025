"use client";

import { ComponentProps, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";

type ExportableData = Record<string, unknown>;

type GetDataResult =
  | { success: true; data: ExportableData[] }
  | { success: false; message: string };

type Props = {
  filename: string;
  children?: React.ReactNode;
  onDone?: () => void;
} & (
  | { data: ExportableData[]; getData?: never }
  | {
      data?: never;
      getData: () => Promise<GetDataResult>;
    }
) &
  Omit<ComponentProps<typeof Button>, "onClick" | "children">;

export default function ExportCSV({
  data,
  getData,
  filename,
  children,
  onDone,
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
      let exportData: ExportableData[] | undefined;

      if (data) {
        exportData = data;
      } else if (getData) {
        const result = await getData();

        if (!result.success) {
          toast.error("Export failed", {
            description: result.message,
          });
          return;
        }

        exportData = result.data;
      }

      if (!exportData) {
        const errorMessage = "No data or getData function provided";
        toast.error("Export failed", {
          description: errorMessage,
        });
        return;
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
    } catch (error) {
      console.error(error);

      toast.error("Export failed", {
        description: "An error occured during export.",
      });
    } finally {
      setIsLoading(false);
      onDone?.();
    }
  };

  return (
    <Button
      {...buttonProps}
      onClick={handleExport}
      disabled={isLoading || buttonProps.disabled}
    >
      {children ? (
        <LoadingSwap isLoading={isLoading}>{children}</LoadingSwap>
      ) : (
        <>
          <LoadingSwap isLoading={isLoading}>
            <Download className="h-4 w-4" />
          </LoadingSwap>
          {isLoading ? "Exporting..." : "Export CSV"}
        </>
      )}
    </Button>
  );
}
