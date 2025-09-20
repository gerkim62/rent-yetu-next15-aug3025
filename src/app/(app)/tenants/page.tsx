import { ActionButton } from "@/components/ui/action-button";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UpsertPaymentModal } from "@/features/payments/components/upsert";
import { endTenancy } from "@/features/tenants/actions/end-tenancy";
import TenantsFilters from "@/features/tenants/components/filters";
import { UpsertTenantModal } from "@/features/tenants/components/upsert";
import { getTenants } from "@/features/tenants/server/get-tenants";
import { formatCurrency } from "@/lib/format";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import {
  Calendar,
  CheckCircle,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  PlusCircle,
  UserMinus,
  Users,
} from "lucide-react";

export default async function TenantsPage({
  searchParams,
}: PageProps<"/tenants">) {
  const { q } = loadSearchQuerySearchParams(await searchParams);
  const tenantsRes = await getTenants({ page: 1, limit: 100, q });

  if (!tenantsRes?.data?.success || !tenantsRes?.data?.payload) {
    return (
      <div className="container mx-auto py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
            <p className="text-muted-foreground mt-1">
              {tenantsRes?.data?.message || "Failed to load tenants"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const tenants = tenantsRes.data.payload; // enriched shape from server
  const unitOptions = tenantsRes.data.unitOptions || [];

  const activeCount = tenantsRes.data.pagination.total || 0;

  const totalArrears = tenantsRes.data.totalArrears || 0;
  const totalOverpaid = tenantsRes.data.totalAdvancePayments || 0;

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenants ({q})</h1>
          <p className="text-muted-foreground mt-1">
            Manage your tenants and rental information
          </p>
        </div>
        <UpsertTenantModal units={unitOptions}>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Tenant
          </Button>
        </UpsertTenantModal>
      </div>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
            <p className="text-xs text-muted-foreground">
              {activeCount} active
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              With Active Tenancy
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeCount}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently occupying units
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Arrears</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {formatCurrency(totalArrears, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">Across all tenants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Advance Payments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalOverpaid, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">Across all Tenants</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters (presentational; unchanged) */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle>Tenant Directory</CardTitle>
              <CardDescription>Search and filter your tenants</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <TenantsFilters />

          {/* Results Count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {tenants.length} of {activeCount} tenants
            </p>
          </div>

          {/* Tenants Table */}
          <div className="rounded-md border">
            <div className="w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Property & Unit</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Rent</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Last Payment</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tenants.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Users className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">
                            No tenants found
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    tenants.map((t) => {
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
                              <div>
                                {/* 
                                removing this causes the ppayment btn to not populate correctly intermittently
                                */}
                                <p hidden>{JSON.stringify(t)}</p>

                                {t.name}
                              </div>
                              {tenancy && (
                                <ActionButton
                                  variant="destructive"
                                  size="sm"
                                  requireAreYouSure
                                  areYouSureDescription="The tenant will be removed from this unit."
                                  action={endTenancy.bind(null, {
                                    tenancyId: tenancy.id,
                                  })}
                                  yesText="Yes, remove"
                                  className="py-0! h-6 px-2 text-xs font-normal opacity-80 hover:opacity-100 gap-1 rounded-sm"
                                >
                                  <UserMinus />
                                  Remove tenant
                                </ActionButton>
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
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Mail className="h-3 w-3" />
                                  {t.email}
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
                                      tenancyId: tenancy!.id,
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
                                  {new Date(
                                    last.paidAt
                                  ).toLocaleDateString()} •{" "}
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
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
