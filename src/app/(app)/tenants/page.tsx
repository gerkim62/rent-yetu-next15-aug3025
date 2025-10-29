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
import TenantsFilters from "@/features/tenants/components/filters";
import { ExportTenants } from "@/features/tenants/components/export-tenants";
import { AddTenantModal } from "@/features/tenants/components/add-tenant-modal";
import { EndTenancyModal } from "@/features/tenants/components/end-tenancy-modal";
import { EditEmergencyContactDialog } from "@/features/tenants/components/edit-emergency-contact-dialog";
import { EditTenantDetailsDialog } from "@/features/tenants/components/edit-tenant-details-dialog";
import { getTenants } from "@/features/tenants/server/get-tenants";
import { formatCurrency, formatDate } from "@/lib/format";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import { StatsGrid, StatCard } from "@/shared/components";
import {
  Calendar,
  CheckCircle,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  UserMinus,
  Users,
} from "lucide-react";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import Pagination from "@/shared/components/pagination";
import { loadTenantsFiltersSearchParams } from "@/features/tenants/search-params/filters";
import Link from "next/link";
import { ErrorLoading } from "@/shared/components";
// 
import { cn } from "@/lib/utils";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { zonedStartOfDay } from "@/lib/zoned-date-helpers";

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
                const last = tenancy?.transactions?.[0];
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
                      <TableHead>Tenant</TableHead>
                      <TableHead>Property & Unit</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Rent</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead>Last Payment</TableHead>
                      <TableHead>Join Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tenants.map((t) => {
                      const tenancy = t.tenancies?.[0];
                      const last = tenancy?.transactions?.[0];
                      const tenancyOption = tenancy
                        ? [
                            {
                              id: tenancy.id,
                              label: `${t.name} — ${tenancy.unit.property.name} / ${tenancy.unit.name}`,
                            },
                          ]
                        : [];

                      return (
                        <TableRow key={t.id} className="group">
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <p>{t.name}</p>
                                <EditTenantDetailsDialog
                                  tenant={{
                                    id: t.id,
                                    name: t.name,
                                    phone: t.phone,
                                    email: t.email,
                                  }}
                                >
                                  <Button
                                    variant="link"
                                    size="sm"
                                    className="h-auto p-0 text-xs underline-offset-2 hover:underline"
                                  >
                                    Edit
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
                                    variant="destructive"
                                    size="sm"
                                    className="py-0! h-6 px-2 text-xs font-normal opacity-80 hover:opacity-100 gap-1 rounded-sm"
                                  >
                                    <UserMinus />
                                    Remove tenant
                                  </Button>
                                </EndTenancyModal>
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
                              <EditEmergencyContactDialog
                                tenantId={t.id}
                                tenantName={t.name}
                                currentEmergencyContact={t.emergencyContact}
                              >
                                <Button
                                  variant="link"
                                  className="h-auto p-0 text-xs underline-offset-2 hover:underline"
                                >
                                  Emergency Contact
                                </Button>
                              </EditEmergencyContactDialog>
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
                                  </div>
                                );
                              })()
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {last ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <div className="font-mono font-semibold">
                                    {formatCurrency(last.amount, "Ksh")}
                                  </div>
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
                                      className="p-0! mb-1 -ml-0"
                                      variant={"ghost"}
                                    >
                                      <Pencil size={10} className="" />
                                    </Button>
                                  </UpsertPaymentModal>
                                </div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {formatDate(new Date(last.paidAt))} •{" "}
                                  {String(last.method).replaceAll("_", " ")}
                                </div>
                                {last.reference && (
                                  <div className="text-xs text-muted-foreground">
                                    Ref: {last.reference}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {tenancy?.assignedAt ? (
                              <div className="text-sm">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {formatDate(new Date(tenancy.assignedAt))}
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
