"use client";

import { useState, useEffect } from "react";
import { useAction } from "next-safe-action/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";
import { getPaymentHistory } from "../server/get-payment-history";
import { ExportPaymentHistory } from "./export-payment-history";
import { Calendar, Receipt, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaymentHistorySheetProps {
  children: React.ReactNode;
  unitExtraChargeId: number;
  chargeName: string;
  unitName: string;
}

export function PaymentHistorySheet({
  children,
  unitExtraChargeId,
  chargeName,
  unitName,
}: PaymentHistorySheetProps) {
  const [open, setOpen] = useState(false);
  const [selectedTenancyId, setSelectedTenancyId] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { execute, result, isPending } = useAction(getPaymentHistory);

  useEffect(() => {
    if (open) {
      execute({
        unitExtraChargeId,
        tenancyId: selectedTenancyId === "all" ? undefined : parseInt(selectedTenancyId),
        page: currentPage,
        limit: itemsPerPage,
      });
    }
  }, [open, selectedTenancyId, currentPage, unitExtraChargeId, execute]);

  const data = result?.data;
  const payments = data?.success && data.payload ? data.payload.payments : [];
  const tenancies = data?.success && data.payload ? data.payload.tenancies : [];
  const pagination = data?.success && data.pagination ? data.pagination : null;

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setSelectedTenancyId("all");
      setCurrentPage(1);
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <div onClick={() => setOpen(true)}>{children}</div>
      <SheetContent className="w-full sm:max-w-3xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Payment History</SheetTitle>
          <SheetDescription>
            {chargeName} - {unitName}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {/* Tenant Filter */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Filter by Tenant</label>
              <Select
                value={selectedTenancyId}
                onValueChange={(value) => {
                  setSelectedTenancyId(value);
                  setCurrentPage(1); // Reset to first page when filter changes
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tenant" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    All Tenants {pagination && `(${pagination.total} payments)`}
                  </SelectItem>
                  {tenancies.map((tenancy) => (
                    <SelectItem key={tenancy.id} value={tenancy.id.toString()}>
                      <div className="flex items-center gap-2">
                        <span>{tenancy.tenant.name}</span>
                        {tenancy.isActive && (
                          <Badge variant="default" className="text-xs">
                            Current
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Export Button */}
            {payments.length > 0 && (
              <div className="pt-6">
                <ExportPaymentHistory
                  chargeName={chargeName}
                  unitName={unitName}
                  visibleData={payments.map((payment) => ({
                    "Payment ID": payment.id,
                    "Date": formatDate(new Date(payment.paidAt)),
                    "Time": formatTime(new Date(payment.paidAt)),
                    "Tenant Name": payment.tenant.name,
                    "Tenant Status": payment.tenancy.isActive ? "Current" : "Past",
                    "Amount (Ksh)": payment.amount.toFixed(2),
                    "Payment Method": payment.method.replace(/_/g, " "),
                    "Payment Type": payment.type,
                    "Reference": payment.reference ?? "",
                    "Description": payment.description ?? "",
                  }))}
                />
              </div>
            )}
          </div>

          {/* Summary */}
          {!isPending && pagination && pagination.total > 0 && (
            <div className="bg-muted rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Payments</p>
                  <p className="text-2xl font-bold">{pagination.total}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Showing Page</p>
                  <p className="text-2xl font-bold">
                    {pagination.page} of {pagination.totalPages}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Payments Table */}
          {isPending ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No payments found</h3>
              <p className="text-muted-foreground mt-2">
                {selectedTenancyId === "all"
                  ? "No payments have been recorded for this charge yet."
                  : "No payments found for the selected tenant."}
              </p>
            </div>
          ) : (
            <>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Tenant</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Reference</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm font-medium">
                              <Calendar className="h-3 w-3" />
                              {formatDate(new Date(payment.paidAt))}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatTime(new Date(payment.paidAt))}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{payment.tenant.name}</div>
                              {payment.tenancy.isActive && (
                                <Badge variant="default" className="text-xs mt-1">
                                  Current
                                </Badge>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="font-semibold">
                            {formatCurrency(payment.amount, "Ksh")}
                          </div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {payment.type.toLowerCase()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-normal">
                            {payment.method.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[200px]">
                            {payment.reference ? (
                              <div className="text-sm">{payment.reference}</div>
                            ) : (
                              <span className="text-sm text-muted-foreground">—</span>
                            )}
                            {payment.description && (
                              <div className="text-xs text-muted-foreground mt-1 truncate">
                                {payment.description}
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                    {pagination.total} payments
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={!pagination.hasPrev || isPending}
                    >
                      Previous
                    </Button>
                    <div className="flex items-center gap-1">
                      {pagination.totalPages <= 10 ? (
                        // Show all pages if 10 or less
                        [...Array(pagination.totalPages)].map((_, i) => (
                          <Button
                            key={i}
                            variant={currentPage === i + 1 ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(i + 1)}
                            disabled={isPending}
                            className={cn("w-10", currentPage === i + 1 && "pointer-events-none")}
                          >
                            {i + 1}
                          </Button>
                        ))
                      ) : (
                        // Show current page info for many pages
                        <span className="text-sm font-medium px-3">
                          Page {pagination.page} of {pagination.totalPages}
                        </span>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={!pagination.hasNext || isPending}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
