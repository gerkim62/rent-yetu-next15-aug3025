import { ActionButton } from "@/components/ui/action-button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar"; // Added
import { Badge } from "@/components/ui/badge"; // Added
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deletePayment } from "@/features/payments/actions/delete-payment";
import { ExportPayments } from "@/features/payments/components/export-payments";
import { UpsertPaymentModal } from "@/features/payments/components/upsert";
import { loadPaymentMethodSearchParams } from "@/features/payments/search-params/payment-method";
import { getPayments } from "@/features/payments/server/get-payments";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";
import { StatCard, StatsGrid, ErrorLoading } from "@/shared/components";
import { FilterBar } from "@/shared/components/filter-bar";
import Pagination from "@/shared/components/pagination";
import SearchInput from "@/shared/components/search-input";
import DetailsViewDialog from "@/shared/components/details-view-dialog";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import { PaymentMethod } from "@prisma/client";

import {
  Building2,
  Calendar,
  CheckCircle,
  DollarSign,
  Pencil,
  Plus,
  Trash2,
  Info,
} from "lucide-react";
import Link from "next/link";

// Helper function to get initials from a name
const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
};

export default async function PaymentsPage({
  searchParams,
}: PageProps<"/payments">) {
  type PaymentRow = {
    id: number;
    amount: number;
    paidAt: Date | string;
    method: string;
    description: string | null;
    reference: string | null;
    tenancyId: number;
    tenantName: string;
    tenantEmail: string | null;
    unitName: string;
    propertyName: string;
    propertyId: number;
  };

  const isPaymentMethodKey = (
    v: string
  ): v is keyof typeof PaymentMethod =>
    Object.prototype.hasOwnProperty.call(PaymentMethod, v);

  const toPaymentMethod = (v: string): keyof typeof PaymentMethod =>
    isPaymentMethodKey(v) ? v : "CASH";

  // Fetch payments (includes tenancies + stats now)
  const awaitedSearchParams = await searchParams;

  const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);

  const { q: search } = loadSearchQuerySearchParams(awaitedSearchParams);

  const { method } = loadPaymentMethodSearchParams(awaitedSearchParams);

  const paymentsResult = await getPayments({ page, limit, search, method });

  const pagination = paymentsResult.data?.pagination;

  if (!paymentsResult?.data?.success || !paymentsResult?.data?.payload) {
    return (
      <div className="flex-1 space-y-4">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Rent Payments</h1>
          </div>
          <p className="text-muted-foreground mt-1 w-full">
            {paymentsResult?.data?.message || "Failed to load payments"}
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <ErrorLoading
              title="Error loading payments"
              subtitle={
                paymentsResult?.data?.message || "Failed to load payments"
              }
              icon={<DollarSign />}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const payments: PaymentRow[] = paymentsResult.data.payload.map((p) => ({
    id: p.id,
    amount: p.amount,
    paidAt: p.paidAt,
    method: p.method,
    description: p.description ?? null,
    reference: p.reference ?? null,
    tenancyId: p.tenancy.id,
    tenantName: p.tenancy.tenant.name,
    tenantEmail: p.tenancy.tenant.email ?? null,
    unitName: p.tenancy.unit.name,
    propertyName: p.tenancy.unit.property.name,
    propertyId: p.tenancy.unit.property.id,
  }));

  const tenancyOptions = (paymentsResult.data.tenancies || []).map((t) => ({
    id: t.id,
    label: `${t.tenant.name} — ${t.unit.property.name} / ${t.unit.name}`,
  }));

  // Stats provided by server (all-time totals and current month)
  const stats = paymentsResult.data.stats || {
    thisMonthAmount: 0,
    thisMonthCount: 0,
    totalPaymentsAllTime: payments.length,
    totalAmountReceivedOnPage: payments.reduce(
      (sum, p) => sum + (p.amount || 0),
      0
    ),
  };
  const totalPaymentsAllTime = stats.totalPaymentsAllTime;
  const totalReceivedAllTime = stats.totalAmountAllTime; // all-time amount now
  const thisMonthAmount = stats.thisMonthAmount;
  const thisMonthCount = stats.thisMonthCount;

  return (
    <div className="min-h-full bg-background">
      <div className="space-y-8">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Rent Payments</h1>
            <UpsertPaymentModal tenancies={tenancyOptions}>
              <Button>
                <Plus />
                <span className="hidden -mr-1 xs:inline">Record</span> Rent Payment
              </Button>
            </UpsertPaymentModal>
          </div>
          <p className="text-muted-foreground mt-1 w-full">
            Track rent payments{" "}
            <span className="hidden sm:inline">made by tenants</span>
          </p>
        </div>

        {/* Summary Cards (based on available DB fields) */}
        <StatsGrid>
          <StatCard
            title="This Month Received"
            value={formatCurrency(thisMonthAmount, "Ksh")}
            description="Amount collected"
            icon={Calendar}
            valueClassName="text-2xl font-bold "
          />
          <StatCard
            title="Payments This Month"
            value={thisMonthCount}
            description="Number of payments"
            icon={CheckCircle}
            iconClassName="h-4 w-4 "
          />
          <StatCard
            title="Total Received"
            value={formatCurrency(totalReceivedAllTime, "Ksh")}
            description="Across all time"
            icon={DollarSign}
          />
          <StatCard
            title="Total Payments"
            value={totalPaymentsAllTime}
            description="All-time records"
            icon={Building2}
          />
        </StatsGrid>

        {/* Filters (presentational only; unchanged per request) */}
        <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0 sm:py-4">
          <CardHeader className="px-0 sm:px-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="">Payment Management</CardTitle>
                <CardDescription>Track rent payments</CardDescription>
              </div>
              <ExportPayments
                visibleData={payments.map((p) => {
                  const paidAtDate = new Date(p.paidAt);
                  return {
                    "Transaction ID": p.id,
                    "Tenant Name": p.tenantName,
                    "Tenant Email": p.tenantEmail,
                    "Property Name": p.propertyName,
                    "Unit Name": p.unitName,
                    "Amount (Ksh)": p.amount.toFixed(2),
                    "Paid At (Date)": paidAtDate.toISOString().split("T")[0],
                    "Paid At (Time)": paidAtDate.toTimeString().split(" ")[0],
                    "Payment Method": String(p.method).replaceAll("_", " "),
                    Reference: p.reference ?? "",
                    Description: p.description ?? "",
                  };
                })}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0 sm:py-4 sm:px-4 pt-0 sm:-mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex-1">
                <SearchInput placeholder="Search by tenant, unit, property, reference..." />
              </div>
              <FilterBar
                filters={[
                  {
                    searchParam: "method",
                    placeholder: "Payment Method",

                    options: [
                      {
                        label: "All Methods",
                        value: "ALL",
                      },
                      ...Object.values(PaymentMethod).map((m) => ({
                        label: m.replaceAll("_", " "),
                        value: m,
                      })),
                    ],
                  },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        {/* Payments Table */}
        <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0 sm:py-4">
          <CardContent className="p-0 sm:px-4 border sm:border-0 rounded ">
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground px-2">
                Showing {payments.length} payments
              </p>
            </div>
            {payments.length === 0 ? (
              <div className="py-8">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <DollarSign />
                    </EmptyMedia>
                    <EmptyTitle>No payments found</EmptyTitle>
                    <EmptyDescription>
                      {search || method
                        ? "Try adjusting your search or filters."
                        : "Get started by recording your first payment."}
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    {search || method ? (
                      <Button asChild variant="link" size="sm">
                        <Link scroll={false} href={"/payments"}>
                          Clear Filters
                        </Link>
                      </Button>
                    ) : (
                      <UpsertPaymentModal tenancies={tenancyOptions}>
                        <Button size="sm">
                          <Plus className="h-4 w-4 mr-1" />
                            Add Rent Payment
                        </Button>
                      </UpsertPaymentModal>
                    )}
                  </EmptyContent>
                </Empty>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                      {/* --- TABLE HEADER (RESPONSIVE) --- */}
                      <TableHead>Tenant</TableHead>
                      <TableHead className="hidden lg:table-cell">Unit</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Paid At
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Method
                      </TableHead>
                      <TableHead className="hidden xl:table-cell">
                        Reference
                      </TableHead>
                      <TableHead className="hidden xl:table-cell">
                        Description
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((p) => {
                      const initials = getInitials(p.tenantName);
                      return (
                        <TableRow
                          key={p.id}
                          className="group hover:bg-muted/50 transition-colors"
                        >
                          {/* --- TENANT CELL (AVATAR) --- */}
                          <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 hidden sm:flex">
                              {/* <AvatarImage src={p.tenantAvatarUrl} /> */}
                              <AvatarFallback>{initials}</AvatarFallback>
                            </Avatar>
                            <div className="space-y-0.5">
                              <p className="font-medium">{p.tenantName}</p>
                              <p className="text-sm text-muted-foreground hidden md:block">
                                {p.tenantEmail}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        {/* --- UNIT CELL (CLEANED UP) --- */}
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex flex-col">
                            <Button
                              asChild
                              variant="link"
                              className="justify-start p-0 h-auto"
                            >
                              <Link
                                href={{
                                  pathname: `/units`,
                                  query: {
                                    q: p.unitName,
                                  },
                                }}
                              >
                                {p.unitName}
                              </Link>
                            </Button>
                            <Button
                              asChild
                              variant="link"
                              className="justify-start p-0 h-auto text-sm text-muted-foreground italic"
                            >
                              <Link href={`/properties/${p.propertyId}`}>
                                {p.propertyName}
                              </Link>
                            </Button>
                          </div>
                        </TableCell>

                        {/* --- AMOUNT CELL --- */}
                        <TableCell>
                          <div className="font-mono font-semibold">
                            {formatCurrency(p.amount, "Ksh")}
                          </div>
                        </TableCell>

                        {/* --- PAID AT CELL (RESPONSIVE) --- */}
                        <TableCell className="hidden md:table-cell">
                          {(() => {
                            const date =
                              typeof p.paidAt === "string"
                                ? new Date(p.paidAt)
                                : p.paidAt;
                            if (isNaN(date.getTime())) return "-";
                            return (
                              <div className="space-y-1">
                                <div>{formatDate(date)}</div>
                                <div className="text-sm text-muted-foreground">
                                  {formatTime(date)}
                                </div>
                              </div>
                            );
                          })()}
                        </TableCell>

                        {/* --- METHOD CELL (BADGE) --- */}
                        <TableCell className="hidden lg:table-cell">
                          <Badge variant="outline" className="capitalize">
                            {String(p.method).replaceAll("_", " ").toLowerCase()}
                          </Badge>
                        </TableCell>

                        {/* --- REFERENCE CELL (RESPONSIVE) --- */}
                        <TableCell className="hidden xl:table-cell">
                          {p.reference || "-"}
                        </TableCell>

                        {/* --- DESCRIPTION CELL (RESPONSIVE) --- */}
                        <TableCell className="hidden xl:table-cell max-w-[260px]">
                          {p.description ? (
                            p.description.length > 20 ? (
                              <DetailsViewDialog
                                title="Payment Description"
                                description={p.description}
                              >
                                  <Button variant="link" className="gap-1 p-0 h-auto text-left no-underline">
                                    {p.description.slice(0, 20)}... <Info className="w-3 h-3" />
                                  </Button>
                              </DetailsViewDialog>
                            ) : (
                              <span title={p.description}>{p.description}</span>
                            )
                          ) : (
                            "-"
                          )}
                        </TableCell>

                        {/* --- ACTIONS CELL --- */}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <UpsertPaymentModal
                              tenancies={tenancyOptions}
                              payment={{
                                id: p.id,
                                amount: p.amount,
                                paidAt: p.paidAt,
                                method: toPaymentMethod(String(p.method)),
                                description: p.description ?? undefined,
                                reference: p.reference ?? undefined,
                                tenancyId: p.tenancyId,
                              }}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                              >
                                <Pencil className="h-4 w-4" />
                                  <span className="sr-only">Edit rent payment</span>
                              </Button>
                            </UpsertPaymentModal>
                            <ActionButton
                              action={deletePayment.bind(null, {
                                id: Number(p.id),
                              })}
                              requireAreYouSure
                                areYouSureDescription="This will permanently delete this rent payment."
                              yesText="Yes, delete"
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                                <span className="sr-only">Delete rent payment</span>
                            </ActionButton>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
            {pagination && pagination.totalPages > 1 && (
              <Pagination
                existingSearchParams={awaitedSearchParams}
                {...pagination}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}