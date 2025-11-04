import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { Badge } from "@/components/ui/badge";
import { getExtraChargePayments } from "@/features/extra-charges/server/get-extra-charge-payments";
import { getActiveUnitCharges } from "@/features/extra-charges/server/get-active-unit-charges";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import Pagination from "@/shared/components/pagination";
import SearchInput from "@/shared/components/search-input";
import { Receipt, DollarSign } from "lucide-react";
import { PaymentFiltersClient } from "@/features/extra-charges/components/payment-filters-client";
import { BulkPaymentDialogWrapper } from "@/features/extra-charges/components/bulk-payment-dialog-wrapper";
import ExportCSV from "@/shared/components/export-csv";
import type { PageProps } from "@/types/page-props";
import { PaymentMethod } from "@prisma/client";

export default async function ExtraChargePaymentsPage({
    searchParams,
}: PageProps<"/extra-charges/payments">) {
    const awaitedSearchParams = await searchParams;
    const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);
    const { q } = loadSearchQuerySearchParams(awaitedSearchParams);

    // Parse filter params
    const unitId =
        awaitedSearchParams["unitId"] && typeof awaitedSearchParams["unitId"] === "string"
            ? parseInt(awaitedSearchParams["unitId"])
            : undefined;
    const extraChargeId =
        awaitedSearchParams["chargeId"] && typeof awaitedSearchParams["chargeId"] === "string"
            ? parseInt(awaitedSearchParams["chargeId"])
            : undefined;
    const tenancyId =
        awaitedSearchParams["tenancyId"] && typeof awaitedSearchParams["tenancyId"] === "string"
            ? parseInt(awaitedSearchParams["tenancyId"])
            : undefined;
    const method = (() => {
        const methodParam = awaitedSearchParams["method"];
        if (!methodParam || typeof methodParam !== "string") {
            return undefined;
        }
        const paymentMethods = Object.values(PaymentMethod);
        return paymentMethods.find(pm => pm === methodParam);
    })();
    const dateFrom =
        awaitedSearchParams["dateFrom"] && typeof awaitedSearchParams["dateFrom"] === "string"
            ? new Date(awaitedSearchParams["dateFrom"])
            : undefined;
    const dateTo =
        awaitedSearchParams["dateTo"] && typeof awaitedSearchParams["dateTo"] === "string"
            ? new Date(awaitedSearchParams["dateTo"])
            : undefined;

    const result = await getExtraChargePayments({
        page,
        limit,
        q,
        unitId,
        extraChargeId,
        tenancyId,
        method,
        dateFrom,
        dateTo,
    });

    // Get active unit charges for bulk payment dialog
    const chargesResult = await getActiveUnitCharges();
    const activeUnitCharges = chargesResult?.data?.success
        ? chargesResult.data.payload
        : [];

    if (!result?.data?.success) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Extra Charge Payments
                        </h1>
                        <p className="text-muted-foreground">
                            Manage and track all extra charge payments
                        </p>
                    </div>
                </div>
                <Card>
                    <CardContent className="py-8">
                        <Empty>
                            <EmptyMedia>
                                <Receipt className="h-12 w-12 text-muted-foreground" />
                            </EmptyMedia>
                            <EmptyContent>
                                <EmptyHeader>
                                    <EmptyTitle>Error Loading Payments</EmptyTitle>
                                    <EmptyDescription>
                                        {result?.data?.message || "Failed to load payments"}
                                    </EmptyDescription>
                                </EmptyHeader>
                            </EmptyContent>
                        </Empty>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const { payments, filterOptions } = result.data.payload;
    const pagination = result.data.pagination;

    // Calculate stats
    const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const uniqueTenants = new Set(payments.map((p) => p.tenancy.tenant.id)).size;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Extra Charge Payments
                    </h1>
                    <p className="text-muted-foreground">
                        Manage and track all extra charge payments
                    </p>
                </div>
                <div className="flex gap-2">
                    <BulkPaymentDialogWrapper charges={activeUnitCharges} />
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
                        <Receipt className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pagination?.total || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Showing {payments.length} on this page
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(totalAmount, "Ksh")}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            From current page payments
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unique Tenants</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{uniqueTenants}</div>
                        <p className="text-xs text-muted-foreground">
                            From current page payments
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Search and Actions */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <SearchInput placeholder="Search payments..." className="md:w-96" />
                <div className="flex gap-2">
                    {payments.length > 0 && (
                        <ExportCSV
                            variant="outline"
                            size="sm"
                            visibleData={payments.map((payment) => ({
                                "Payment ID": payment.id,
                                "Date": formatDate(new Date(payment.paidAt)),
                                "Time": formatTime(new Date(payment.paidAt)),
                                "Property": payment.unitExtraCharge.unit.property.name,
                                "Unit": payment.unitExtraCharge.unit.name,
                                "Charge": payment.unitExtraCharge.extraCharge.name,
                                "Tenant": payment.tenancy.tenant.name,
                                "Amount (Ksh)": payment.amount.toFixed(2),
                                "Payment Method": payment.method.replace(/_/g, " "),
                                "Payment Type": payment.type,
                                "Reference": payment.reference ?? "",
                                "Description": payment.description ?? "",
                                "Recorded On": formatDate(new Date(payment.createdAt)),
                            }))}
                            filename={`extra-charge-payments-${new Date().toISOString().split("T")[0]}.csv`}
                        />
                    )}
                </div>
            </div>

            {/* Filters */}
            <PaymentFiltersClient filterOptions={filterOptions} />

            {/* Payments Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>
                        All extra charge payments with filtering options
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {payments.length === 0 ? (
                        <Empty>
                            <EmptyMedia>
                                <Receipt className="h-12 w-12 text-muted-foreground" />
                            </EmptyMedia>
                            <EmptyContent>
                                <EmptyHeader>
                                    <EmptyTitle>No Payments Found</EmptyTitle>
                                    <EmptyDescription>
                                        {q
                                            ? "No payments match your search criteria"
                                            : "No extra charge payments have been recorded yet"}
                                    </EmptyDescription>
                                </EmptyHeader>
                            </EmptyContent>
                        </Empty>
                    ) : (
                        <div className="space-y-4">
                            <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date & Time</TableHead>
                                            <TableHead>Property & Unit</TableHead>
                                            <TableHead>Charge</TableHead>
                                            <TableHead>Tenant</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                            <TableHead>Method</TableHead>
                                            <TableHead>Reference</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {payments.map((payment) => {
                                            const isActive =
                                                !payment.tenancy.removedAt ||
                                                payment.tenancy.removedAt > new Date();

                                            return (
                                                <TableRow key={payment.id}>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="text-sm font-medium">
                                                                {formatDate(new Date(payment.paidAt))}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {formatTime(new Date(payment.paidAt))}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="text-sm font-medium">
                                                                {payment.unitExtraCharge.unit.property.name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {payment.unitExtraCharge.unit.name}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="font-medium">
                                                            {payment.unitExtraCharge.extraCharge.name}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <div>
                                                                <div className="font-medium">
                                                                    {payment.tenancy.tenant.name}
                                                                </div>
                                                                {isActive && (
                                                                    <Badge
                                                                        variant="default"
                                                                        className="text-xs mt-1"
                                                                    >
                                                                        Active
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
                                                        <Badge variant="secondary">
                                                            {payment.method.replace(/_/g, " ")}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="max-w-[200px]">
                                                            {payment.reference ? (
                                                                <div className="text-sm">{payment.reference}</div>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">
                                                                    —
                                                                </span>
                                                            )}
                                                            {payment.description && (
                                                                <div className="text-xs text-muted-foreground mt-1 truncate">
                                                                    {payment.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {pagination && pagination.totalPages > 1 && (
                                <Pagination
                                    {...pagination}
                                    existingSearchParams={awaitedSearchParams}
                                />
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
