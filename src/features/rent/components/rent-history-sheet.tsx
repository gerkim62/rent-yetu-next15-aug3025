"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { History, Pencil, ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getUnitRentHistory } from "../actions/get-unit-rent-history";
import { EditRentModal } from "./edit-rent-modal";
import { ExportRentHistory } from "./export-rent-history";
import { formatCurrency, formatDate } from "@/lib/format";
import { Rent } from "@prisma/client";
import { endOfDay, isAfter, isBefore, startOfDay } from "date-fns";

type UnitWithProperty = {
  id: number;
  name: string;
  property: { id: number; name: string };
};

interface RentHistorySheetProps {
  children: React.ReactNode;
  unit: UnitWithProperty;
}

const ITEMS_PER_PAGE = 10;

export function RentHistorySheet({ children, unit }: RentHistorySheetProps) {
  const [open, setOpen] = React.useState(false);
  const [rents, setRents] = React.useState<Rent[]>([]);
  const [currentPage, setCurrentPage] = React.useState(1);

  const { execute, isPending } = useAction(getUnitRentHistory, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        setRents(data.payload);
        setCurrentPage(1);
      }
    },
  });

  React.useEffect(() => {
    if (open) {
      execute({ unitId: unit.id });
    }
  }, [open, unit.id, execute]);

  const totalPages = Math.ceil(rents.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedRents = rents.slice(startIndex, endIndex);

  const canGoToPrevious = currentPage > 1;
  const canGoToNext = currentPage < totalPages;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-[90%] sm:max-w-3xl overflow-y-auto px-2">
        <SheetHeader className="px-1">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Rent History - {unit.name}
              </SheetTitle>
              <SheetDescription>
                Complete rent change history for this unit
              </SheetDescription>
            </div>
            {!isPending && rents.length > 0 && (
              <ExportRentHistory
                unitId={unit.id}
                unitName={unit.name}
                visibleData={rents.map((rent) => {
                  const now = new Date();
                  const validFrom = new Date(rent.validFrom);
                  const validUntil = rent.validUntil
                    ? new Date(rent.validUntil)
                    : null;

                  const isFuture = validFrom > now;
                  const isExpired = validUntil ? validUntil < now : false;
                  const isActive = !isFuture && !isExpired;

                  let status = "Past";
                  if (isActive) status = "Active";
                  if (isFuture) status = "Scheduled";

                  return {
                    "Rent ID": rent.id,
                    "Unit ID": unit.id,
                    "Unit Name": unit.name,
                    "Property ID": unit.property.id,
                    "Property Name": unit.property.name,
                    "Amount (Ksh)": rent.amount.toFixed(2),
                    "Valid From": new Date(rent.validFrom)
                      .toISOString()
                      .split("T")[0],
                    "Valid Until": rent.validUntil
                      ? new Date(rent.validUntil).toISOString().split("T")[0]
                      : "Ongoing",
                    Status: status,
                    "Entry Number": rents.length - rents.indexOf(rent),
                    "Created At": new Date(rent.createdAt)
                      .toISOString()
                      .split("T")[0],
                    "Updated At": new Date(rent.updatedAt)
                      .toISOString()
                      .split("T")[0],
                  };
                })}
              />
            )}
          </div>
        </SheetHeader>

        <div className="mt-6 pb-6">
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[140px]">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Valid From</TableHead>
                  <TableHead>Valid Until</TableHead>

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
                      <TableCell className="text-right">
                        <Skeleton className="h-8 w-10 ml-auto" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : rents.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground py-8"
                    >
                      No rent history found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRents.map((rent) => {
                    const now = new Date();

                    // Normalize now to within the day if you want day-level precision
                    const todayStart = startOfDay(now);
                    const todayEnd = endOfDay(now);

                    const validFrom = new Date(rent.validFrom);
                    const validUntil = rent.validUntil
                      ? new Date(rent.validUntil)
                      : null;

                    const isFuture = isAfter(validFrom, todayEnd); // starts after today
                    const isExpired = validUntil
                      ? isBefore(validUntil, todayStart)
                      : false; // ended before today
                    const isActive = !isFuture && !isExpired;

                    return (
                      <TableRow key={rent.id}>
                        <TableCell className="font-semibold">
                          {formatCurrency(rent.amount, "Ksh")}
                        </TableCell>
                        <TableCell>
                          {isActive && (
                            <Badge className="bg-green-500 text-white">
                              Active
                            </Badge>
                          )}
                          {isFuture && (
                            <Badge className="bg-blue-500 text-white">
                              Scheduled
                            </Badge>
                          )}
                          {!isActive && !isFuture && (
                            <span className="text-muted-foreground text-sm bg-muted px-2 py-1 rounded">
                              Past
                            </span>
                          )}
                        </TableCell>
                        <TableCell>{formatDate(rent.validFrom)}</TableCell>
                        <TableCell>
                          {rent.validUntil === null
                            ? "Unspecifed"
                            : formatDate(rent.validUntil)}
                        </TableCell>

                        <TableCell className="text-right">
                          <EditRentModal rent={rent}>
                            <Button variant="ghost" size="sm">
                              <Pencil className="w-4 h-4" />
                            </Button>
                          </EditRentModal>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {!isPending && rents.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between mt-4 px-2 gap-2">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(endIndex, rents.length)}{" "}
                of {rents.length} entries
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