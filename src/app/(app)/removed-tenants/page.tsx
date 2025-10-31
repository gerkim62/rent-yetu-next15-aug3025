import { Badge } from "@/components/ui/badge";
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
import { UpsertPaymentModal } from "@/features/payments/components/upsert";
import { ExportRemovedTenants } from "@/features/removed-tenants/components/export-removed-tenants";
import RemovedTenantsFilters from "@/features/removed-tenants/components/filters";
import { RestoreTenancyModal } from "@/features/removed-tenants/components/restore-tenancy-modal";
import { WaiveRentBalanceButton } from "@/features/removed-tenants/components/waive-rent-balance-button";
import { getRemovedTenants } from "@/features/removed-tenants/server/get-removed-tenants";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ErrorLoading, StatCard, StatsGrid } from "@/shared/components";
import Pagination from "@/shared/components/pagination";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import {
    Calendar,
    Mail,
    MapPin,
    Phone,
    Plus,
    UserPlus,
    Users
} from "lucide-react";

export default async function RemovedTenantsPage({
    searchParams,
}: PageProps<"/removed-tenants">) {
    const awaitedSearchParams = await searchParams;
    const { q } = loadSearchQuerySearchParams(awaitedSearchParams);
    const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);

    const tenantsRes = await getRemovedTenants({ page, limit, q });

    if (!tenantsRes?.data?.success || !tenantsRes?.data?.payload) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Removed Tenants</h1>
                    </div>
                </div>
                <Card>
                    <CardContent className="py-8">
                        <ErrorLoading
                            title="Error loading removed tenants"
                            subtitle={tenantsRes?.data?.message || "Failed to load removed tenants"}
                            icon={<Users />}
                        />
                    </CardContent>
                </Card>
            </div>
        );
    }

    const tenants = tenantsRes.data.payload;
    const pagination = tenantsRes.data.pagination;
    const totalRemoved = tenantsRes.data.pagination.total || 0;
    const totalArrears = tenantsRes.data.totalArrears || 0;
    const totalOverpaid = tenantsRes.data.totalAdvancePayments || 0;

    // Calculate unique properties affected
    const uniqueProperties = new Set(
        tenants
            .map(t => t.tenancies?.[0]?.unit.property.id)
            .filter(id => id !== undefined)
    ).size;

    return (
        <div className="min-h-full bg-background">
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col items-center justify-between">
                    <div className="flex items-center justify-between gap-4 w-full">
                        <div className="flex items-center gap-4">
                            <h1 className="text-3xl font-bold tracking-tight">Removed Tenants</h1>
                        </div>
                    </div>
                    <p className="hidden md:block text-muted-foreground mt-1 w-full">
                        View tenants who have been removed from properties
                    </p>
                </div>
                {/* Summary Cards */}
                <StatsGrid>
                    <StatCard
                        title="Total Removed Tenants"
                        value={totalRemoved}
                        description={`${totalRemoved} tenants removed`}
                        icon={Users}
                    />
                    <StatCard
                        title="Outstanding Balances"
                        value={formatCurrency(totalArrears, "Ksh")}
                        description="From removed tenancies"
                        valueClassName="text-2xl font-bold text-destructive"
                    />
                    <StatCard
                        title="Advance Payments"
                        value={formatCurrency(totalOverpaid, "Ksh")}
                        description="From removed tenancies"
                    />
                    <StatCard
                        title="Properties Affected"
                        value={uniqueProperties}
                        description="Properties with removed tenants"
                        icon={MapPin}
                    />
                </StatsGrid>

                {/* Filters (presentational; unchanged) */}
                <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border  py-0">
                    <div className="sm:p-6 lg:p-8">
                        <CardHeader className="px-0">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <CardTitle>Removed Tenants Directory</CardTitle>
                                    <CardDescription>Search and view removed tenants</CardDescription>
                                </div>
                                <ExportRemovedTenants
                                    visibleData={tenants.map((t) => {
                                        const tenancy = t.tenancies?.[0];
                                        const last = tenancy?.rentPayments?.[0];
                                        const bal = t.balance ?? 0;
                                        return {
                                            "Tenant ID": t.id,
                                            "Tenant Name": t.name,
                                            Phone: t.phone,
                                            Email: t.email,
                                            "Property Name": tenancy?.unit.property.name ?? "",
                                            "Unit Name": tenancy?.unit.name ?? "",
                                            "Monthly Rent (Ksh)": (t.activeRent?.amount ?? 0).toFixed(2),
                                            "Balance (Ksh)": bal.toFixed(2),
                                            "Balance Status":
                                                bal > 0 ? "Arrears" : bal < 0 ? "Advance" : "Paid",
                                            "Last Payment Amount (Ksh)": last?.amount.toFixed(2) ?? "",
                                            "Last Payment Date": last?.paidAt
                                                ? new Date(last.paidAt).toISOString().split("T")[0]
                                                : "",
                                            "Last Payment Method": last?.method
                                                ? String(last.method).replaceAll("_", " ")
                                                : "",
                                            "Last Payment Reference": last?.reference ?? "",
                                            "Tenancy Period": tenancy?.assignedAt && tenancy?.removedAt
                                                ? `${new Date(tenancy.assignedAt).toISOString().split("T")[0]} to ${new Date(tenancy.removedAt).toISOString().split("T")[0]}`
                                                : "",
                                        };
                                    })}
                                />
                            </div>
                        </CardHeader>
                        <CardContent className="px-0">
                            <RemovedTenantsFilters />

                            {/* Results Count */}
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-sm text-muted-foreground">
                                    Showing {tenants.length} of {totalRemoved} removed tenants
                                </p>
                            </div>

                            {/* Tenants Table */}
                            <div className="rounded border sm:border-0">
                                <div className="w-full overflow-auto">
                                    {tenants.length === 0 ? (
                                        <div className="py-8">
                                            <Empty>
                                                <EmptyHeader>
                                                    <EmptyMedia variant="icon">
                                                        <Users />
                                                    </EmptyMedia>
                                                    <EmptyTitle>No removed tenants found</EmptyTitle>
                                                    <EmptyDescription>
                                                        {q
                                                            ? "Try adjusting your search."
                                                            : "No tenants have been removed yet."}
                                                    </EmptyDescription>
                                                </EmptyHeader>
                                                <EmptyContent>
                                                    {q ? (
                                                        <Button asChild variant="link" size="sm">
                                                            <a href="/removed-tenants">Clear Search</a>
                                                        </Button>
                                                    ) : null}
                                                </EmptyContent>
                                            </Empty>
                                        </div>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Tenant</TableHead>
                                                    <TableHead>Property & Unit</TableHead>
                                                    <TableHead>Contact</TableHead>
                                                    <TableHead>Rent</TableHead>
                                                    <TableHead>Balance</TableHead>
                                                        <TableHead>Tenancy Period</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {tenants.map((t) => {
                                                    const tenancy = t.tenancies?.[0];

                                                    return (
                                                        <TableRow key={t.id} className="group">
                                                            <TableCell>
                                                                <div className="space-y-1">
                                                                    <div>
                                                                        <p hidden>{JSON.stringify(t)}</p>
                                                                        {t.name}
                                                                    </div>
                                                                    {tenancy && (
                                                                        <RestoreTenancyModal
                                                                            tenancyId={tenancy.id}
                                                                            tenantName={t.name}
                                                                            unitName={tenancy.unit.name}
                                                                            propertyName={tenancy.unit.property.name}
                                                                        >
                                                                            <Button
                                                                                variant="default"
                                                                                size="sm"
                                                                                className="py-0! h-6 px-2 text-xs font-normal opacity-80 hover:opacity-100 gap-1 rounded-sm"
                                                                            >
                                                                                <UserPlus />
                                                                                Restore tenant
                                                                            </Button>
                                                                        </RestoreTenancyModal>
                                                                    )}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                {tenancy ? (
                                                                    <div className="space-y-1">
                                                                        <p className="font-medium flex items-center gap-1">
                                                                            <MapPin className="h-3 w-3" />
                                                                            {tenancy.unit.property.name}
                                                                        </p>
                                                                        <Badge variant="outline" className="text-xs">
                                                                            {tenancy.unit.name}
                                                                        </Badge>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted-foreground">-</span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="space-y-1">
                                                                    <p className="text-sm flex items-center gap-1">
                                                                        <Phone className="h-3 w-3" />
                                                                        {t.phone}
                                                                    </p>
                                                                    {tenancy && (
                                                                        <p className={cn("text-xs text-muted-foreground flex items-center gap-1", !t.email && "italic text-xs")}>
                                                                            <Mail className="h-3 w-3" />
                                                                            {t.email || "No email provided"}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                {tenancy ? (
                                                                    <div className="font-medium">
                                                                        {formatCurrency(
                                                                            t.activeRent?.amount ?? 0,
                                                                            "Ksh"
                                                                        )}
                                                                        <p className="text-xs text-muted-foreground italic">
                                                                            Monthly
                                                                        </p>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted-foreground">-</span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                {tenancy ? (
                                                                    (() => {
                                                                        const bal = t.balance ?? 0;
                                                                        const cls =
                                                                            bal > 0 ? "text-destructive" : "text-primary";
                                                                        return (
                                                                            <div className="flex flex-col gap-2">
                                                                                <div className={`font-semibold ${cls}`}>
                                                                                    {formatCurrency(Math.abs(bal), "Ksh")}
                                                                                    {bal < 0 ? " Unpaid" : " Advance"}
                                                                                </div>
                                                                                <div className="flex gap-2">
                                                                                    <UpsertPaymentModal
                                                                                        tenancies={[
                                                                                            {
                                                                                                id: tenancy.id,
                                                                                                label: `${t.name} — ${tenancy.unit.property.name} / ${tenancy.unit.name}`,
                                                                                            },
                                                                                        ]}
                                                                                    >
                                                                                        <Button
                                                                                            size="sm"
                                                                                            variant={
                                                                                                bal > 0 ? "destructive" : "secondary"
                                                                                            }
                                                                                            className="h-6 px-2 text-xs w-min"
                                                                                        >
                                                                                            <Plus /> Payment
                                                                                        </Button>
                                                                                    </UpsertPaymentModal>
                                                                                    {bal < 0 && (
                                                                                        <WaiveRentBalanceButton
                                                                                            tenancyId={tenancy.id}
                                                                                            tenantName={t.name}
                                                                                            arrearsAmount={Math.abs(bal)}
                                                                                        />
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })()
                                                                ) : (
                                                                    <span className="text-muted-foreground">-</span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                {tenancy ? (
                                                                    <div className="space-y-1">
                                                                        <div className="text-sm">
                                                                            <div className="flex items-center gap-1 text-muted-foreground">
                                                                                <Calendar className="h-3 w-3" />
                                                                                From: {formatDate(new Date(tenancy.assignedAt))}
                                                                            </div>
                                                                            <div className="flex items-center gap-1">
                                                                                <Calendar className="h-3 w-3" />
                                                                                {tenancy.removedAt && ("To: " + formatDate(new Date(tenancy.removedAt)))}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted-foreground">-</span>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })}
                                            </TableBody>
                                        </Table>
                                    )}
                                </div>
                            </div>

                            {pagination.totalPages > 1 && (
                                <div className="mt-6 border-t pt-4">
                                    <Pagination
                                        {...pagination}
                                        existingSearchParams={awaitedSearchParams}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </div>
                </Card>
            </div>
        </div>
    );
}