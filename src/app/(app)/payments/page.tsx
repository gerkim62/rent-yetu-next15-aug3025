import { ActionButton } from "@/components/ui/action-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { UpsertPaymentModal } from "@/features/payments/components/upsert";
import { deletePayment } from "@/features/payments/actions/delete-payment";
import { getPayments } from "@/features/payments/server/get-payments";
import { formatCurrency } from "@/lib/format";
import { TransactionMethod } from "@prisma/client";
import {
  Building2,
  Calendar,
  CheckCircle,
  DollarSign,
  Filter,
  Pencil,
  PlusCircle,
  Search,
  Trash2
} from "lucide-react";
import Link from "next/link";

export default async function PaymentsPage() {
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

  const isTransactionMethodKey = (
    v: string
  ): v is keyof typeof TransactionMethod =>
    Object.prototype.hasOwnProperty.call(TransactionMethod, v);

  const toTransactionMethod = (v: string): keyof typeof TransactionMethod =>
    isTransactionMethodKey(v) ? v : "CASH";

  // Fetch payments (includes tenancies + stats now) TODO: hook up pagination UI
  const paymentsResult = await getPayments({ page: 1, limit: 100 });

  if (!paymentsResult?.data?.success || !paymentsResult?.data?.payload) {
    return (
      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Payments</h2>
          <div className="flex items-center space-x-2">
            {/* Record Payment button (disabled when unauthorized) */}
            <Button disabled>
              <PlusCircle className="mr-2 h-4 w-4" />
              Record Payment
            </Button>
          </div>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <DollarSign className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">
              {paymentsResult?.data?.success
                ? "No payments found"
                : "Error loading payments"}
            </h3>
            <p className="text-muted-foreground">
              {paymentsResult?.data?.success
                ? "Get started by recording your first payment."
                : paymentsResult?.data?.message || "Failed to load payments"}
            </p>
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
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Payments</h2>
        <div className="flex items-center space-x-2">
          <UpsertPaymentModal tenancies={tenancyOptions}>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Record Payment
            </Button>
          </UpsertPaymentModal>
        </div>
      </div>

      {/* Summary Cards (based on available DB fields) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* 1. This Month Amount */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              This Month Received
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(thisMonthAmount, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">Amount collected</p>
          </CardContent>
        </Card>
        {/* 2. This Month Count */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Payments This Month
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonthCount}</div>
            <p className="text-xs text-muted-foreground">Number of payments</p>
          </CardContent>
        </Card>
        {/* 3. Total Received (all time) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Received
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalReceivedAllTime, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">Across all time</p>
          </CardContent>
        </Card>
        {/* 4. Total Payments All Time */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Payments
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPaymentsAllTime}</div>
            <p className="text-xs text-muted-foreground">All-time records</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters (presentational only; unchanged per request) */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Management</CardTitle>
          <CardDescription>
            Track rent payments and other receipts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by tenant, property, or unit..."
                  className="pl-8"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select>
                <SelectTrigger className="w-[130px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="received">Received</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="deposit">Deposit</SelectItem>
                  <SelectItem value="utility">Utility</SelectItem>
                  <SelectItem value="fee">Fee</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Paid At</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <DollarSign className="h-8 w-8 text-muted-foreground" />
                      <p className="text-muted-foreground">No payments found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                payments.map((p) => (
                  <TableRow key={p.id} className="group">
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{p.tenantName}</p>
                        <p className="text-sm text-muted-foreground">
                          {p.tenantEmail}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="">
                        <div className="flex items-center">
                          <Button className="px-0!" asChild variant="link">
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
                        </div>
                        <div>
                          <Button
                            className="p-0! -mt-2 mb-1.5 text-sm italic"
                            asChild
                            variant="link"
                          >
                            <Link
                              href={{
                                pathname: `/properties`,
                                query: {
                                  q: p.propertyName,
                                },
                              }}
                            >
                              {p.propertyName}
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono font-semibold">
                        {formatCurrency(p.amount, "Ksh")}
                      </div>
                    </TableCell>
                    <TableCell>
                      {(() => {
                        const date =
                          typeof p.paidAt === "string"
                            ? new Date(p.paidAt)
                            : p.paidAt;
                        if (isNaN(date.getTime())) return "-";
                        return (
                          <div className="space-y-1">
                            <div>{date.toLocaleDateString()}</div>
                            <div className="text-sm text-muted-foreground">
                              {date.toLocaleTimeString()}
                            </div>
                          </div>
                        );
                      })()}
                    </TableCell>
                    <TableCell>
                      {String(p.method).replaceAll("_", " ")}
                    </TableCell>
                    <TableCell>{p.reference || "-"}</TableCell>
                    <TableCell
                      className="max-w-[260px] truncate"
                      title={p.description || undefined}
                    >
                      {p.description || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <UpsertPaymentModal
                          tenancies={tenancyOptions}
                          payment={{
                            id: p.id,
                            amount: p.amount,
                            paidAt: p.paidAt,
                            method: toTransactionMethod(String(p.method)),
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
                            <span className="sr-only">Edit payment</span>
                          </Button>
                        </UpsertPaymentModal>
                        <ActionButton
                          action={deletePayment.bind(null, {
                            id: Number(p.id),
                          })}
                          requireAreYouSure
                          areYouSureDescription="This will permanently delete this payment."
                          yesText="Yes, delete"
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete payment</span>
                        </ActionButton>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          {/* Results Count */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {payments.length} payments
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
