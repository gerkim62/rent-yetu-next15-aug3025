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
import { getUnitTenancies } from "../server/get-unit-tenancies";
import { ExportPaymentHistory } from "./export-payment-history";
import { Calendar, Receipt, User, History, ChevronLeft, ChevronRight } from "lucide-react";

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
  const [selectedTenancyId, setSelectedTenancyId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasFetchedTenancies, setHasFetchedTenancies] = useState(false);
  const itemsPerPage = 10;

  const { execute: executeTenancies, result: tenanciesResult, isPending: isFetchingTenancies } = useAction(getUnitTenancies);
  const { execute, result, isPending } = useAction(getPaymentHistory);

  const data = result?.data;
  const tenanciesData = tenanciesResult?.data;
  const tenancies = tenanciesData?.success && tenanciesData.payload
    ? tenanciesData.payload.tenancies
    : (data?.success && data.payload ? data.payload.tenancies : []);

  // Fetch tenancies list when sheet opens
  useEffect(() => {
    if (open && !hasFetchedTenancies) {
      executeTenancies({ unitExtraChargeId });
      setHasFetchedTenancies(true);
    }
  }, [open, hasFetchedTenancies, unitExtraChargeId, executeTenancies]);

  // Preselect active tenant on first load
  useEffect(() => {
    if (open && selectedTenancyId === null && tenancies.length > 0) {
      const activeTenancy = tenancies.find((t) => t.isActive);
      if (activeTenancy) {
        setSelectedTenancyId(activeTenancy.id.toString());
      } else if (tenancies[0]) {
        // If no active tenant, select the first one
        setSelectedTenancyId(tenancies[0].id.toString());
      }
    }
  }, [open, tenancies, selectedTenancyId, isFetchingTenancies]);

  useEffect(() => {
    if (open && selectedTenancyId && selectedTenancyId !== null) {
      execute({
        unitExtraChargeId,
        tenancyId: parseInt(selectedTenancyId),
        page: currentPage,
        limit: itemsPerPage,
      });
    }
  }, [open, selectedTenancyId, currentPage, unitExtraChargeId, execute]);

  const payments = data?.success && data.payload ? data.payload.payments : [];
  const pagination = data?.success && data.pagination ? data.pagination : null;

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setSelectedTenancyId(null);
      setCurrentPage(1);
      setHasFetchedTenancies(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <div onClick={() => setOpen(true)}>{children}</div>
      <SheetContent className="w-[90%] sm:max-w-3xl overflow-y-auto px-2">
        <SheetHeader className="px-1">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <SheetTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Payment History - {unitName}
              </SheetTitle>
              <SheetDescription>
                {chargeName}
              </SheetDescription>
            </div>
            {!isPending && payments.length > 0 && (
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
            )}
          </div>
        </SheetHeader>

        <div className="mt-6 pb-6">
          {/* Loading State - while fetching initial data */}
          {(isFetchingTenancies || (open && !tenanciesResult)) ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : /* No Tenants State */
            tenancies.length === 0 ? (
              <div className="text-center py-12">
                <User className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No tenants found</h3>
                <p className="text-muted-foreground mt-2">
                  This unit has no tenant history yet. Assign a tenant to start tracking payments.
                </p>
              </div>
            ) : (
              <>
                {/* Tenant Filter */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                    <div className="flex-1 w-full sm:w-auto">
                      <label className="text-sm font-medium mb-2 block">Filter by Tenant</label>
                      <Select
                        value={selectedTenancyId ?? undefined}
                        onValueChange={(value) => {
                          setSelectedTenancyId(value);
                          setCurrentPage(1); // Reset to first page when filter changes
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select tenant" />
                        </SelectTrigger>
                        <SelectContent>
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
                  </div>          {/* Payments Table */}
          {isPending ? (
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
                          {[...Array(3)].map((_, i) => (
                            <TableRow key={i}>
                              <TableCell>
                                <Skeleton className="h-4 w-28" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-4 w-32" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-4 w-24 ml-auto" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-6 w-20" />
                              </TableCell>
                              <TableCell>
                                <Skeleton className="h-4 w-24" />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No payments found</h3>
              <p className="text-muted-foreground mt-2">
                          No payments found for the selected tenant.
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
                            <div className="flex flex-col sm:flex-row items-center justify-between mt-4 px-2 gap-2">
                              <div className="text-sm text-muted-foreground">
                    Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                                {pagination.total} entries
                              </div>
                              <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={!pagination.hasPrev || isPending}
                    >
                                  <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </Button>
                                <div className="text-sm font-medium">
                                  Page {pagination.page} of {pagination.totalPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={!pagination.hasNext || isPending}
                    >
                      Next
                                  <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
              </>
            )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
