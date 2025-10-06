"use client";

import { ComponentProps, useState } from "react";
import { ChevronDown, Download, Filter, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { RequireAtLeastOne } from "type-fest";
import { convertToCSV, downloadCSV, ExportableData } from "@/shared/utils/csv";

export type { ExportableData } from "@/shared/utils/csv";

export type GetDataResult =
  | { success: true; data: ExportableData[] }
  | { success: false; message: string };

type ExportSource = {
  visibleData?: ExportableData[];
  getAllData?: () => Promise<GetDataResult>;
};

// ✅ Require at least one of the two data sources
type RequiredExportSource = RequireAtLeastOne<
  ExportSource,
  "visibleData" | "getAllData"
>;

export type ExportCSVProps = {
  filename: string;
  children?: React.ReactNode;
  onDone?: () => void;
} & RequiredExportSource &
  Omit<ComponentProps<typeof Button>, "onClick" | "children">;

export default function ExportCSV({
  visibleData,
  getAllData,
  filename,
  children,
  onDone,
  ...buttonProps
}: ExportCSVProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const hasDropdown = visibleData && getAllData;

  const handleExport = async (useGetAllData: boolean) => {
    setIsLoading(true);
    setIsOpen(false);

    try {
      let exportData: ExportableData[] | undefined;

      if (useGetAllData && getAllData) {
        const result = await getAllData();

        if (!result.success) {
          toast.error("Export failed", { description: result.message });
          return;
        }

        exportData = result.data;
      } else if (visibleData) {
        exportData = visibleData;
      } else if (getAllData) {
        const result = await getAllData();

        if (!result.success) {
          toast.error("Export failed", { description: result.message });
          return;
        }

        exportData = result.data;
      }

      if (!exportData) {
        toast.error("Export failed", {
          description: "No data available to export.",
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
        description: "An error occurred during export.",
      });
    } finally {
      setIsLoading(false);
      onDone?.();
    }
  };

  return hasDropdown ? (
    <TooltipProvider>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button {...buttonProps} disabled={isLoading || buttonProps.disabled}>
                {children ? (
                  <>
                    <LoadingSwap isLoading={isLoading}>{children}</LoadingSwap>
                    {!isLoading && <ChevronDown className="ml-2 h-4 w-4" />}
                  </>
                ) : (
                  <>
                    <LoadingSwap isLoading={isLoading}>
                      <Download className="h-4 w-4" />
                    </LoadingSwap>
                    {isLoading ? (
                      "Exporting..."
                    ) : (
                      <>
                        Export
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </>
                )}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>Choose export option</p>
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleExport(false)}>
            <Filter className="mr-2 h-4 w-4" />
            Export {visibleData.length} Filtered
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport(true)}>
            <Database className="mr-2 h-4 w-4" />
            Export all Records
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
  ) : (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            {...buttonProps}
            onClick={() => handleExport(false)}
            disabled={isLoading || buttonProps.disabled}
          >
            {children ? (
              <LoadingSwap isLoading={isLoading}>{children}</LoadingSwap>
            ) : (
              <>
                <LoadingSwap isLoading={isLoading}>
                  <Download className="h-4 w-4" />
                </LoadingSwap>
                {isLoading ? "Exporting..." : "Export"}
              </>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Export data to CSV</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
