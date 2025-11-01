"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, History, Pencil } from "lucide-react";
import { getPriceHistory } from "../server/get-price-history";
import { CorrectPriceDialog } from "./correct-price-dialog";
import { ExportPriceHistory } from "./export-price-history";
import { formatCurrency, formatDate } from "@/lib/format";

interface PriceRecord {
  id: number;
  amount: number;
  effectiveSince: Date;
  effectiveUntil: Date | null;
  isActive: boolean;
  durationDays: number;
}

interface PriceHistorySheetProps {
  children: React.ReactNode;
  unitExtraChargeId: number;
  chargeName: string;
    unitName: string;
}

const ITEMS_PER_PAGE = 10;

export function PriceHistorySheet({
  children,
  unitExtraChargeId,
  chargeName,
    unitName,
}: PriceHistorySheetProps) {
  const [open, setOpen] = React.useState(false);
  const [prices, setPrices] = React.useState<PriceRecord[]>([]);
  const [currentPage, setCurrentPage] = React.useState(1);

  const { execute, isPending } = useAction(getPriceHistory, {
    onSuccess: ({ data }) => {
      if (data?.success && data.payload?.prices) {
        setPrices(data.payload.prices);
        setCurrentPage(1);
      } else {
        toast.error(data?.message || "Failed to fetch price history");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to fetch price history");
    },
  });

  React.useEffect(() => {
    if (open) {
      // Fetch all data at once (no pagination limit)
      execute({ unitExtraChargeId, page: 1, limit: 50 });
    }
  }, [open, unitExtraChargeId, execute]);

  const totalPages = Math.ceil(prices.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedPrices = prices.slice(startIndex, endIndex);

  const canGoToPrevious = currentPage > 1;
  const canGoToNext = currentPage < totalPages;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-[90%] sm:max-w-3xl overflow-y-auto px-2">
        <SheetHeader className="px-1">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <SheetTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Price History - {unitName}
              </SheetTitle>
              <SheetDescription>
                {chargeName} - Complete price change history
              </SheetDescription>
            </div>
                      {!isPending && prices.length > 0 && (
                          <ExportPriceHistory
                              unitName={unitName}
                              chargeName={chargeName}
                              visibleData={prices.map((price, index) => ({
                                  "Price ID": price.id,
                                  "Unit Name": unitName,
                                  "Charge Name": chargeName,
                                  "Amount (Ksh)": formatCurrency(price.amount, "Ksh").replace("Ksh ", ""),
                                  "Effective From": new Date(price.effectiveSince)
                                      .toISOString()
                                      .split("T")[0],
                                  "Effective Until": price.effectiveUntil
                                      ? new Date(price.effectiveUntil).toISOString().split("T")[0]
                                      : "Unspecified",
                                  Status: price.isActive ? "Active" : "Past",
                                  "Duration (Days)": price.durationDays,
                                  "Entry Number": prices.length - index,
                              }))}
                          />
                      )}
          </div>
        </SheetHeader>

              <div className="mt-6 pb-6">
          {/* Price History Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[140px]">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Effective From</TableHead>
                  <TableHead>Effective Until</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPending ? (
                  // Loading skeleton
                  Array.from({ length: 3 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="h-8 w-10 ml-auto" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : prices.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground py-8"
                    >
                      No price history found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedPrices.map((price) => {
                    return (
                      <TableRow key={price.id}>
                        <TableCell className="font-semibold">
                          {formatCurrency(price.amount, "Ksh")}
                        </TableCell>
                        <TableCell>
                          {price.isActive && (
                            <Badge variant="default">Active</Badge>
                          )}
                          {!price.isActive && price.effectiveUntil && (
                            <Badge variant="outline">Past</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {formatDate(new Date(price.effectiveSince))}
                        </TableCell>
                        <TableCell>
                          {price.effectiveUntil
                            ? formatDate(new Date(price.effectiveUntil))
                            : "Unspecified"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDuration(price.durationDays, price.isActive)}
                        </TableCell>
                        <TableCell className="text-right">
                          <CorrectPriceDialog
                            priceRecord={price}
                            chargeName={chargeName}
                            unitName={unitName}
                            onSuccess={() => {
                              // Refresh data
                              execute({ unitExtraChargeId, page: 1, limit: 50 });
                            }}
                          >
                            <Button variant="ghost" size="sm">
                              <Pencil className="w-4 h-4" />
                            </Button>
                          </CorrectPriceDialog>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {!isPending && prices.length > 0 && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between mt-4 px-2 gap-2">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(endIndex, prices.length)}{" "}
                of {prices.length} entries
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  disabled={!canGoToPrevious}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <div className="text-sm font-medium">
                  Page {currentPage} of {totalPages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={!canGoToNext}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function formatDuration(days: number, isActive: boolean): string {
  if (isActive) {
    if (days === 0) return "Started today";
    if (days === 1) return "1 day (Active)";
    if (days < 30) return `${days} days (Active)`;
    if (days < 365) {
      const months = Math.floor(days / 30);
      return `${months} month${months !== 1 ? "s" : ""} (Active)`;
    }
    const years = Math.floor(days / 365);
    return `${years} year${years !== 1 ? "s" : ""} (Active)`;
  }

  if (days === 0) return "Same day";
  if (days === 1) return "1 day";
  if (days < 30) return `${days} days`;
  if (days < 365) {
    const months = Math.floor(days / 30);
    return `${months} month${months !== 1 ? "s" : ""}`;
  }
  const years = Math.floor(days / 365);
  return `${years} year${years !== 1 ? "s" : ""}`;
}
