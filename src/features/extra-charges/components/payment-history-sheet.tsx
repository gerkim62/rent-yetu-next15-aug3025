"use client";

import React, { useState, useEffect } from "react";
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
  const itemsPerPage = 10;

  const { execute: executeTenancies, result: tenanciesResult, isPending: isFetchingTenancies } = useAction(getUnitTenancies);
  const { execute, result, isPending } = useAction(getPaymentHistory);

  const data = result?.data;
  const tenanciesData = tenanciesResult?.data;
  const tenancies = React.useMemo(() => {
    return tenanciesData?.success && tenanciesData.payload
      ? tenanciesData.payload.tenancies
      : (data?.success && data.payload ? data.payload.tenancies : []);
  }, [tenanciesData, data]);

  // Fetch tenancies list when sheet opens
  useEffect(() => {
    if (open) {
      executeTenancies({ unitExtraChargeId });
    }
  }, [open, unitExtraChargeId, executeTenancies]);

  // Preselect active tenant when tenancies are loaded
  useEffect(() => {
    if (!(open && selectedTenancyId === null && tenancies.length > 0 && !isFetchingTenancies)) {
      return;
    }

    const activeTenancy = tenancies.find((t) => t.isActive);
    const defaultTenancy = activeTenancy || tenancies[0];
    if (!defaultTenancy) {
      return;
    }

    // Use setTimeout to defer setState to next tick
    const timeoutId = setTimeout(() => {
      setSelectedTenancyId(defaultTenancy.id.toString());
    }, 0);
    
    return () => {
      clearTimeout(timeoutId);
    };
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
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <div onClick={() => setOpen(true)}>{children}</div>
      <SheetContent className="w-[90%] sm:max-w-3xl overflow-y-auto px-2">
        <SheetHeader className="px-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <SheetTitle className="flex items-center gap-2 text-base">
                <History className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">Payment History - {unitName}</span>
              </SheetTitle>
              <SheetDescription className="truncate text-xs">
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

        <div className="mt-4 pb-4">
          {/* Loading State - while fetching initial data */}
          {(isFetchingTenancies || (open && !tenanciesResult)) ? (
            <div className="space-y-1">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : /* No Tenants State */
            tenancies.length === 0 ? (
              <div className="text-center py-8">
                <User className="mx-auto h-10 w-10 text-muted-foreground" />
                <h3 className="mt-3 text-base font-semibold">No tenants found</h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  This unit has no tenant history yet. Assign a tenant to start tracking payments.
                </p>
              </div>
            ) : (
              <>
                {/* Tenant Filter */}
                  <div className="mb-3">
                    <label className="text-xs font-medium mb-1 block">Tenant</label>
                    <Select
                      value={selectedTenancyId ?? undefined}
                      onValueChange={(value) => {
                        setSelectedTenancyId(value);
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="h-9">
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

                  {/* Payments Table */}
                  {isPending ? (
                    <div className="border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow className="h-9">
                            <TableHead className="h-9 py-2 text-xs">Date</TableHead>
                            <TableHead className="h-9 py-2 text-xs">Tenant</TableHead>
                            <TableHead className="h-9 py-2 text-xs text-right">Amount</TableHead>
                            <TableHead className="h-9 py-2 text-xs">Method</TableHead>
                            <TableHead className="h-9 py-2 text-xs">Reference</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {[...Array(3)].map((_, i) => (
                          <TableRow key={i} className="h-12">
                            <TableCell className="py-2">
                              <Skeleton className="h-3 w-20" />
                            </TableCell>
                            <TableCell className="py-2">
                              <Skeleton className="h-3 w-24" />
                            </TableCell>
                            <TableCell className="py-2">
                              <Skeleton className="h-3 w-16 ml-auto" />
                            </TableCell>
                            <TableCell className="py-2">
                              <Skeleton className="h-5 w-16" />
                            </TableCell>
                            <TableCell className="py-2">
                              <Skeleton className="h-3 w-20" />
                            </TableCell>
                          </TableRow>
                        ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : payments.length === 0 ? (
                      <div className="text-center py-8">
                        <Receipt className="mx-auto h-10 w-10 text-muted-foreground" />
                        <h3 className="mt-3 text-base font-semibold">No payments found</h3>
                        <p className="text-muted-foreground mt-1 text-sm">
                          No payments found for the selected tenant.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="border rounded-lg">
                          <Table>
                            <TableHeader>
                                <TableRow className="h-9">
                                  <TableHead className="h-9 py-2 text-xs">Date</TableHead>
                                  <TableHead className="h-9 py-2 text-xs">Tenant</TableHead>
                                  <TableHead className="h-9 py-2 text-xs text-right">Amount</TableHead>
                                  <TableHead className="h-9 py-2 text-xs">Method</TableHead>
                                  <TableHead className="h-9 py-2 text-xs">Reference</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {payments.map((payment) => (
                            <TableRow key={payment.id} className="h-12">
                              <TableCell className="py-2">
                                <div className="flex items-center gap-1 text-xs font-medium">
                                  <Calendar className="h-3 w-3" />
                                  <span>{formatDate(new Date(payment.paidAt))}</span>
                                </div>
                                <div className="text-[10px] text-muted-foreground">
                                  {formatTime(new Date(payment.paidAt))}
                                </div>
                              </TableCell>
                              <TableCell className="py-2">
                                <div className="font-medium text-xs">{payment.tenant.name}</div>
                                {payment.tenancy.isActive && (
                                  <Badge variant="default" className="text-[10px] h-4 mt-0.5">
                                    Current
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="py-2 text-right">
                                <div className="font-semibold text-xs">
                                  {formatCurrency(payment.amount, "Ksh")}
                                </div>
                                <div className="text-[10px] text-muted-foreground capitalize">
                                  {payment.type.toLowerCase()}
                                </div>
                              </TableCell>
                              <TableCell className="py-2">
                                <Badge variant="secondary" className="font-normal text-[10px] h-5">
                                  {payment.method.replace(/_/g, " ")}
                                </Badge>
                              </TableCell>
                              <TableCell className="py-2">
                                <div className="max-w-[150px]">
                                  {payment.reference ? (
                                    <div className="text-xs truncate">{payment.reference}</div>
                                  ) : (
                                    <span className="text-xs text-muted-foreground">—</span>
                                  )}
                                  {payment.description && (
                                    <div className="text-[10px] text-muted-foreground mt-0.5 truncate">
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
                            <div className="flex items-center justify-between mt-3 px-1">
                              <div className="text-xs text-muted-foreground">
                                {(pagination.page - 1) * pagination.limit + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                  disabled={!pagination.hasPrev || isPending}
                                  className="h-8 px-2"
                                >
                                  <ChevronLeft className="w-3 h-3" />
                                </Button>
                                <div className="text-xs font-medium px-2">
                                  {pagination.page}/{pagination.totalPages}
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                                  disabled={!pagination.hasNext || isPending}
                                  className="h-8 px-2"
                                >
                              <ChevronRight className="w-3 h-3" />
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
