import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ActionButton } from "@/components/ui/action-button";
import { UpsertPaymentModal } from "@/features/payments/components/upsert";
import { getPayments } from "@/features/payments/server/get-payments";
import { deletePayment } from "@/features/payments/server/delete-payment";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import { TransactionMethod } from "@/prisma.gen/enums";
import {
  PlusCircle,
  Upload,
  Search,
  Filter,
  DollarSign,
  CheckCircle,
  Calendar,
  Building2,
  Users,
  Pencil,
  Trash2,
} from "lucide-react";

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

  const isTransactionMethodKey = (v: string): v is keyof typeof TransactionMethod =>
    Object.prototype.hasOwnProperty.call(TransactionMethod, v);

  const toTransactionMethod = (v: string): keyof typeof TransactionMethod =>
    isTransactionMethodKey(v) ? v : "CASH";

  const formatDateTime = (d: Date | string): string => {
    const date = typeof d === "string" ? new Date(d) : d;
    return isNaN(date.getTime()) ? "-" : date.toLocaleString();
  };
  // Fetch payments and active tenancies for the modal
  const [paymentsResult, activeTenancies] = await Promise.all([
    getPayments({ page: 1, limit: 100 }),
    prisma.tenancy.findMany({
      where: { removedAt: null },
      select: {
        id: true,
        tenant: { select: { name: true } },
        unit: {
          select: {
            name: true,
            property: { select: { name: true } },
          },
        },
      },
      orderBy: { id: "desc" },
    }),
  ]);

  if (!paymentsResult?.data?.success || !paymentsResult?.data?.payload) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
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

  const payments: PaymentRow[] = paymentsResult.data.payload.map((p: any) => ({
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

  const tenancyOptions = activeTenancies.map((t) => ({
    id: t.id,
    label: `${t.tenant.name} — ${t.unit.property.name} / ${t.unit.name}`,
  }));

  // Simple summary stats from real data
  const totalPayments = payments.length;
  const totalReceived = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const now = new Date();
  const thisMonthTotal = payments
    .filter((p) => {
      const d = new Date(p.paidAt as any);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    })
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const avgAmount = totalPayments ? totalReceived / totalPayments : 0;

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Payments</h2>
        <div className="flex items-center space-x-2">
          <UpsertPaymentModal tenancies={tenancyOptions}>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Record Payment
            </Button>
          </UpsertPaymentModal>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
        </div>
      </div>

      {/* Summary Cards (based on available DB fields) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Received
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalReceived, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">Across all time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Payments This Month
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(thisMonthTotal, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">Current month only</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Payments
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPayments}</div>
            <p className="text-xs text-muted-foreground">Records</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Amount
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(avgAmount, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">Per payment</p>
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
                <TableHead>Property</TableHead>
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
                  <TableCell colSpan={9} className="text-center py-8">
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
                      <Button className="px-0" asChild variant="link">
                        <Link
                          href={{
                            pathname: `/properties/${String(p.propertyId)}`,
                          }}
                        >
                          {p.propertyName}
                        </Link>
                      </Button>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {p.unitName}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono font-semibold">
                        {formatCurrency(p.amount, "Ksh")}
                      </div>
                    </TableCell>
                    <TableCell>{formatDateTime(p.paidAt)}</TableCell>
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
