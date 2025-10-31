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
import { AddTenantModal } from "@/features/tenants/components/add-tenant-modal";
import { EditEmergencyContactDialog } from "@/features/tenants/components/edit-emergency-contact-dialog";
import { EditTenantDetailsDialog } from "@/features/tenants/components/edit-tenant-details-dialog";
import { EndTenancyModal } from "@/features/tenants/components/end-tenancy-modal";
import { ExportTenants } from "@/features/tenants/components/export-tenants";
import TenantsFilters from "@/features/tenants/components/filters";
import { loadTenantsFiltersSearchParams } from "@/features/tenants/search-params/filters";
import { getTenants } from "@/features/tenants/server/get-tenants";
import { formatCurrency, formatDate } from "@/lib/format";
import { ErrorLoading, StatCard, StatsGrid } from "@/shared/components";
import Pagination from "@/shared/components/pagination";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import {
  Calendar,
  CheckCircle,
  Mail,
  Pencil,
  Phone,
  Plus,
  UserMinus,
  Users
} from "lucide-react";
import Link from "next/link";
// 
import { cn } from "@/lib/utils";
import { zonedStartOfDay } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

export default async function TenantsPage({
  searchParams,
  params,
}: PageProps<"/tenants">) {
  const awaitedSearchParams = await searchParams;
  const { q } = loadSearchQuerySearchParams(awaitedSearchParams);
  const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);
  const { withArrears } = loadTenantsFiltersSearchParams(awaitedSearchParams);

  console.log("test emppty params", await params);

  const tenantsRes = await getTenants({ page, limit, q, withArrears });

  const zonedStartOfDayDate = zonedStartOfDay(new Date(), LOCAL_TIMEZONE);
  console.log("Zoned Start of Day Date:", zonedStartOfDayDate.toISOString());

  if (!tenantsRes?.data?.success || !tenantsRes?.data?.payload) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
          </div>
        </div>
        <Card>
          <CardContent className="py-8">
            <ErrorLoading
              title="Error loading tenants"
              subtitle={tenantsRes?.data?.message || "Failed to load tenants"}
              icon={<Users />}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const tenants = tenantsRes.data.payload; // enriched shape from server
  const unitOptions = tenantsRes.data.unitOptions || [];

  const activeCount = tenantsRes.data.pagination.total || 0;

  const totalArrears = tenantsRes.data.totalArrears || 0;
  const totalOverpaid = tenantsRes.data.totalAdvancePayments || 0;

  const pagination = tenantsRes.data.pagination;

  return (
    <div className="min-h-full bg-background">
      <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
            <AddTenantModal units={unitOptions}>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Tenant
            </Button>
            </AddTenantModal>
        </div>
        <p className="hidden md:block text-muted-foreground mt-1 w-full">
          Manage tenants
        </p>
      </div>
      {/* Summary Cards */}
      <StatsGrid>
        <StatCard
          title="Total Tenants"
          value={activeCount}
          description={`${activeCount} active`}
          icon={Users}
        />
        <StatCard
          title="With Active Tenancy"
          value={activeCount}
          description="Currently occupying units"
          icon={CheckCircle}
            iconClassName="h-4 w-4 "
            valueClassName="text-2xl font-bold "
        />
        <StatCard
          title="Total Arrears"
          value={formatCurrency(totalArrears, "Ksh")}
          description="Across all tenants"
          valueClassName="text-2xl font-bold text-destructive"
        />
        <StatCard
          title="Advance Payments"
          value={formatCurrency(totalOverpaid, "Ksh")}
          description="Across all Tenants"
        />
      </StatsGrid>

      {/* Filters (presentational; unchanged) */}
        <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border  py-0">
          <div className="sm:p-6 lg:p-8">
            <CardHeader className="px-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle>Tenant Directory</CardTitle>
              <CardDescription>Search and filter your tenants</CardDescription>
            </div>
            <ExportTenants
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
                  "Tenancy Status": tenancy ? "Active" : "Inactive",
                  "Tenancy Start Date": tenancy?.assignedAt
                    ? new Date(tenancy.assignedAt).toISOString().split("T")[0]
                    : "",
                  "Tenancy End Date": tenancy?.removedAt
                    ? new Date(tenancy.removedAt).toISOString().split("T")[0]
                    : "",
                };
              })}
            />
          </div>
        </CardHeader>
            <CardContent className="px-0">
          <TenantsFilters />

          {/* Results Count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {tenants.length} of {activeCount} tenants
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
                      <EmptyTitle>No tenants found</EmptyTitle>
                      <EmptyDescription>
                        {q || (withArrears && withArrears !== "unspecified")
                          ? "Try adjusting your search or filters."
                          : "Get started by adding your first tenant."}
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      {q || (withArrears && withArrears !== "unspecified") ? (
                        <Button asChild variant="link" size="sm">
                          <Link href={"/tenants"}>Clear Filters</Link>
                        </Button>
                      ) : (
                              <AddTenantModal units={unitOptions}>
                          <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Tenant
                          </Button>
                              </AddTenantModal>
                      )}
                    </EmptyContent>
                  </Empty>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                            <TableHead className="w-[180px]">Tenant</TableHead>
                            <TableHead className="w-[160px]">Property & Unit</TableHead>
                            <TableHead className="w-[140px]">Contact</TableHead>
                            <TableHead className="w-[110px]">Rent</TableHead>
                            <TableHead className="w-[140px]">Balance</TableHead>
                            <TableHead className="w-[160px]">Last Payment</TableHead>
                            <TableHead className="w-[160px]">Tenancy Period</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tenants.map((t) => {
                      const tenancy = t.tenancies?.[0];
                      const last = tenancy?.rentPayments?.[0];
                      const tenancyOption = tenancy
                        ? [
                            {
                              id: tenancy.id,
                              label: `${t.name} — ${tenancy.unit.property.name} / ${tenancy.unit.name}`,
                            },
                          ]
                        : [];

                      return (
                        <TableRow key={t.id} className="group h-[88px]">
                          <TableCell className="align-top py-4">
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-sm truncate">{t.name}</p>
                                <EditTenantDetailsDialog
                                  tenant={{
                                    id: t.id,
                                    name: t.name,
                                    phone: t.phone,
                                    email: t.email,
                                  }}
                                >
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </Button>
                                </EditTenantDetailsDialog>
                              </div>
                              {tenancy && (
                                <EndTenancyModal
                                  tenancyId={tenancy.id}
                                  tenantName={t.name}
                                  unitName={tenancy.unit.name}
                                  propertyName={tenancy.unit.property.name}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-xs font-normal gap-1.5 border-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                  >
                                    <UserMinus className="h-3 w-3" />
                                    Remove
                                  </Button>
                                </EndTenancyModal>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="align-top py-4">
                            {tenancy ? (
                              <div className="flex flex-col gap-1.5">
                                <p className="font-medium text-sm flex items-center gap-1.5 truncate">
                                  <span className="truncate">{tenancy.unit.property.name}</span>
                                </p>
                                <Badge variant="secondary" className="text-xs w-fit">
                                  {tenancy.unit.name}
                                </Badge>
                              </div>
                            ) : (
                                <span className="text-muted-foreground text-sm">—</span>
                            )}
                          </TableCell>
                          <TableCell className="align-top py-4">
                            <div className="flex flex-col gap-1.5">
                              <p className="text-sm flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                <span className="truncate">{t.phone}</span>
                              </p>
                              {tenancy && (
                                <p className={cn("text-xs text-muted-foreground flex items-center gap-1", !t.email && "italic")}>
                                  <Mail className="h-3 w-3 shrink-0" />
                                  {t.email || "No email provided"}
                                </p>
                              )}
                              <EditEmergencyContactDialog
                                tenantId={t.id}
                                tenantName={t.name}
                                currentEmergencyContact={t.emergencyContact}
                              >
                                <Button
                                  variant="link"
                                  className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground w-fit"
                                >
                                  Emergency
                                </Button>
                              </EditEmergencyContactDialog>
                            </div>
                          </TableCell>
                          <TableCell className="align-top py-4">
                            {tenancy ? (
                              <div>
                                <div className="font-semibold text-sm">
                                  {formatCurrency(
                                    t.activeRent?.amount ?? 0,
                                    "Ksh"
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  /month
                                </p>
                              </div>
                            ) : (
                                <span className="text-muted-foreground text-sm">—</span>
                            )}
                          </TableCell>
                          <TableCell className="align-top py-4">
                            {tenancy ? (
                              (() => {
                                const bal = t.balance ?? 0;
                                const isArrears = bal > 0;
                                return (
                                  <div className="flex flex-col gap-2">
                                    <div>
                                      <div className={cn(
                                        "font-semibold text-sm",
                                        isArrears ? "text-destructive" : "text-primary"
                                      )}>
                                        {formatCurrency(Math.abs(bal), "Ksh")}
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {isArrears ? "Arrears" : "Advance"}
                                      </p>
                                    </div>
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
                                        variant={isArrears ? "default" : "secondary"}
                                        className="h-7 px-2 text-xs w-fit gap-1"
                                      >
                                        <Plus className="h-3 w-3" />
                                        Payment
                                      </Button>
                                    </UpsertPaymentModal>
                                  </div>
                                );
                              })()
                            ) : (
                                <span className="text-muted-foreground text-sm">—</span>
                            )}
                          </TableCell>
                          <TableCell className="align-top py-4">
                            {last ? (
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-sm">
                                    {formatCurrency(last.amount, "Ksh")}
                                  </span>
                                  <UpsertPaymentModal
                                    tenancies={tenancyOption}
                                    payment={{
                                      id: last.id,
                                      amount: last.amount,
                                      paidAt: last.paidAt,
                                      method: last.method,
                                      reference: last.reference,
                                      description: undefined,
                                      tenancyId: tenancy.id,
                                    }}
                                  >
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <Pencil className="h-3 w-3" />
                                    </Button>
                                  </UpsertPaymentModal>
                                </div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Calendar className="h-3 w-3 shrink-0" />
                                  <span className="truncate">{formatDate(new Date(last.paidAt))}</span>
                                </div>
                                <p className="text-xs text-muted-foreground truncate">
                                  {String(last.method).replaceAll("_", " ")}
                                </p>
                              </div>
                            ) : (
                                <span className="text-muted-foreground text-sm">—</span>
                            )}
                          </TableCell>
                          <TableCell className="align-top py-4">
                            {tenancy ? (
                              <div className="flex flex-col gap-1">
                                <div className="text-sm flex items-center gap-1.5">
                                  <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                  <span className="font-medium">Start:</span>
                                  <span className="truncate">{formatDate(new Date(tenancy.assignedAt))}</span>
                                </div>
                                {tenancy.removedAt && (
                                  <div className="text-sm flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                    <span className="font-medium">End:</span>
                                    <span className="truncate">{formatDate(new Date(tenancy.removedAt))}</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                                <span className="text-muted-foreground text-sm">—</span>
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

          {pagination.totalPages>1 && (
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
