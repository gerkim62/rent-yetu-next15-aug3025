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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { UpsertPaymentModal } from "@/features/payments/components/upsert";
import TenantsFilters from "@/features/tenants/components/filters";
import { UpsertTenantModal } from "@/features/tenants/components/upsert";
import { endTenancy } from "@/features/tenants/actions/end-tenancy";
import { getTenants } from "@/features/tenants/server/get-tenants";
import { formatCurrency, formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { TransactionMethod } from "@/prisma.gen/enums";
import type {
  TenantModel,
  TenancyModel,
  TransactionModel,
  UnitModel,
} from "@/prisma.gen/models";
import {
  ArrowLeftRight,
  Calendar,
  CheckCircle,
  Mail,
  MapPin,
  Pencil,
  Phone,
  PlusCircle,
  UserMinus,
  Users,
} from "lucide-react";
import Link from "next/link";

export default async function TenantsPage() {
  type Row = {
    id: number;
    name: string;
    email: string;
    phone: string;
    createdAt?: Date | string;
    activeTenancy?: {
      id: number;
      assignedAt: Date | string;
      unit: {
        id: number;
        name: string;
        rentAmount: number;
        property: { id: number; name: string; location: string };
      };
      lastPayment?: {
        id: number;
        amount: number;
        paidAt: Date | string;
        method: keyof typeof TransactionMethod;
        reference: string | null;
      } | null;
    } | null;
  };
  type RowActiveTenancy = NonNullable<Row["activeTenancy"]>;
  type RowLastPayment = RowActiveTenancy["lastPayment"];

  const isTransactionMethodKey = (
    v: string
  ): v is keyof typeof TransactionMethod =>
    Object.prototype.hasOwnProperty.call(TransactionMethod, v);
  const toTransactionMethod = (v: string): keyof typeof TransactionMethod =>
    isTransactionMethodKey(v) ? v : "CASH";

  const [tenantsRes, unitOptions] = await Promise.all([
    getTenants({ page: 1, limit: 100 }),
    prisma.unit
      .findMany({
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          property: { select: { name: true } },
          tenancies: { select: { id: true, removedAt: true } },
        },
      })
      .then((units) =>
        units
          .filter((u) => !u.tenancies.some((t) => t.removedAt === null))
          .map((u) => ({
            id: u.id,
            label: `${u.name} - ${u.property.name}`,
          }))
      ),
  ]);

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

  // Data shape from getTenants include: tenant.tenancies[0] (active) with unit.rentHistory[0] and transactions[0]
  type TenantWithActiveTenancy = TenantModel & {
    tenancies: Array<
      TenancyModel & {
        unit: UnitModel & {
          rentHistory: Array<{ id: number; amount: number; createdAt: Date }>;
          property: { id: number; name: string; location: string };
        };
        transactions: Array<TransactionModel>;
      }
    >;
  };

  const tenantArray: TenantWithActiveTenancy[] = tenantsRes.data
    .payload as TenantWithActiveTenancy[]; // upstream action guarantees shape

  const rows: Row[] = tenantArray.map((tenant): Row => {
    const activeTenancy = tenant.tenancies[0] || null; // query restricts to one active tenancy
    let lastPayment: RowLastPayment | null = null;
    const transaction = activeTenancy?.transactions[0];
    if (transaction) {
      lastPayment = {
        id: transaction.id,
        amount: transaction.amount,
        paidAt: transaction.paidAt,
        method: toTransactionMethod(String(transaction.method)),
        reference: transaction.reference ?? null,
      };
    }
    // Determine current rent: fall back to unit.rentHistory[0].amount or 0
    const rentAmount = activeTenancy?.unit.rentHistory[0]?.amount ?? 0;
    return {
      id: tenant.id,
      name: tenant.name,
      email: tenant.email,
      phone: tenant.phone,
      createdAt: tenant.createdAt,
      activeTenancy: activeTenancy
        ? {
            id: activeTenancy.id,
            assignedAt: activeTenancy.assignedAt,
            unit: {
              id: activeTenancy.unit.id,
              name: activeTenancy.unit.name,
              rentAmount,
              property: {
                id: activeTenancy.unit.property.id,
                name: activeTenancy.unit.property.name,
                location: activeTenancy.unit.property.location,
              },
            },
            lastPayment,
          }
        : null,
    };
  });

  const total = rows.length;
  const activeCount = rows.filter((r) => !!r.activeTenancy).length;

  // Compute balances (arrears) per active tenancy
  const activeTenancyIds = rows
    .map((r) => r.activeTenancy?.id)
    .filter((id): id is number => typeof id === "number");

  let paidByTenancy = new Map<number, number>();
  if (activeTenancyIds.length > 0) {
    const groups = await prisma.transaction.groupBy({
      by: ["tenancyId"],
      where: { tenancyId: { in: activeTenancyIds } },
      _sum: { amount: true },
    });
    paidByTenancy = new Map(
      groups.map((g) => [g.tenancyId, Number(g._sum.amount ?? 0)])
    );
  }

  const monthsElapsed = (start: Date) => {
    const s = new Date(start);
    const n = new Date();
    return (
      (n.getFullYear() - s.getFullYear()) * 12 +
      (n.getMonth() - s.getMonth()) +
      1
    );
  };

  const balances = new Map<number, number>();
  rows.forEach((r) => {
    const t = r.activeTenancy;
    if (!t) return;
    const months = monthsElapsed(new Date(t.assignedAt));
    const due = (t.unit.rentAmount || 0) * Math.max(0, months);
    const paid = paidByTenancy.get(t.id) ?? 0;
    const balance = +(due - paid).toFixed(2);
    balances.set(r.id, balance);
  });

  const totalArrears = Array.from(balances.values()).reduce(
    (sum, b) => sum + (b > 0 ? b : 0),
    0
  );

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const newTenants = rows.filter(
    (r) => new Date(r.createdAt ?? 0) >= thirtyDaysAgo
  ).length;

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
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
            <div className="text-2xl font-bold">{total}</div>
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
            <p className="text-xs text-muted-foreground">
              Across active tenancies
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Tenants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newTenants}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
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
              Showing {rows.length} of {total} tenants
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
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Users className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">
                            No tenants found
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((t) => {
                      const tenancy = t.activeTenancy;
                      const last = tenancy?.lastPayment;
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
                              <Link
                                href={{ pathname: `/tenants/${String(t.id)}` }}
                                className="font-medium hover:underline block"
                              >
                                {t.name}
                              </Link>
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {t.email}
                              </p>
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
                                <p className="text-xs text-muted-foreground">
                                  Since{" "}
                                  {formatDate(new Date(tenancy.assignedAt))}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {tenancy ? (
                              <div className="font-medium">
                                {formatCurrency(tenancy.unit.rentAmount, "Ksh")}
                                /mo
                              </div>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {tenancy ? (
                              (() => {
                                const bal = balances.get(t.id) ?? 0;
                                const cls =
                                  bal > 0 ? "text-destructive" : "text-primary";
                                return (
                                  <div className={`font-semibold ${cls}`}>
                                    {formatCurrency(bal, "Ksh")}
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
                                <div className="font-mono font-semibold">
                                  {formatCurrency(last.amount, "Ksh")}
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
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* Tenant transfer icon with tooltip (no-op) */}
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      type="button"
                                    >
                                      <ArrowLeftRight className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    Transfer tenant
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              {tenancy && (
                                <>
                                  {/* Add Payment */}
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <UpsertPaymentModal
                                          tenancies={tenancyOption}
                                        >
                                          <Button size="sm" variant="ghost">
                                            <svg
                                              className="size-6 text-green-600"
                                              viewBox="0 0 24 24"
                                              fill="none"
                                              xmlns="http://www.w3.org/2000/svg"
                                            >
                                              <g
                                                id="SVGRepo_bgCarrier"
                                                strokeWidth="0"
                                              ></g>
                                              <g
                                                id="SVGRepo_tracerCarrier"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                              ></g>
                                              <g id="SVGRepo_iconCarrier">
                                                <path
                                                  d="M21 12.5V8C21 6.89543 20.1046 6 19 6H5C3.89543 6 3 6.89543 3 8V17C3 18.1046 3.89543 19 5 19H13"
                                                  stroke="#000000"
                                                  strokeWidth={2}
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                />
                                                <path
                                                  d="M18.5 15V17.5M18.5 20V17.5M18.5 17.5H16M18.5 17.5H21"
                                                  stroke="#000000"
                                                  strokeWidth={2}
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                />
                                                <path
                                                  d="M3 10H20.5"
                                                  stroke="#000000"
                                                  strokeWidth={2}
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                />
                                                <path
                                                  d="M7 15H9"
                                                  stroke="#000000"
                                                  strokeWidth={2}
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                />
                                              </g>
                                            </svg>
                                          </Button>
                                        </UpsertPaymentModal>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Add payment
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>

                                  {/* Edit Last Payment (if exists) */}
                                  {last && (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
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
                                            <Button size="sm" variant="ghost">
                                              <Pencil className="h-4 w-4" />
                                            </Button>
                                          </UpsertPaymentModal>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          Edit last payment
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  )}

                                  {/* End Tenancy */}
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <ActionButton
                                          variant="ghost"
                                          size="sm"
                                          requireAreYouSure
                                          areYouSureDescription="The tenant will be removed from this unit. You can reassign later."
                                          action={endTenancy.bind(null, {
                                            tenancyId: tenancy.id,
                                          })}
                                          yesText="Yes, remove"
                                        >
                                          <UserMinus className="h-4 w-4 text-destructive" />
                                        </ActionButton>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Remove from unit
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </>
                              )}
                            </div>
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
