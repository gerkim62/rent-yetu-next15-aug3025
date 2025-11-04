import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Calendar, CircleDollarSign, DollarSign, Receipt, TrendingUp } from 'lucide-react';
import { getUnitCharge } from '@/features/extra-charges/server/get-unit-charge';
import { ErrorLoading, StatCard, StatsGrid } from '@/shared/components';
import { formatCurrency, formatDate, formatTime } from '@/lib/format';
import { formatFrequency } from '@/features/extra-charges/utils';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { RecordExtraChargePaymentDialog } from '@/features/extra-charges/components/record-extra-charge-payment-dialog';
import { PriceHistorySheet } from '@/features/extra-charges/components/price-history-sheet';

interface PageProps {
    params: Promise<{
        unitId: string;
        chargeId: string;
    }>;
}

export default async function Page({ params }: PageProps) {
    const { chargeId } = await params;
    const unitChargeId = parseInt(chargeId, 10);

    if (isNaN(unitChargeId)) {
        notFound();
    }

    const result = await getUnitCharge({ unitChargeId });

    if (!result?.data?.success || !result?.data?.payload) {
        return (
            <div className="min-h-full bg-background">
                <div className="space-y-8">
                    <div className="flex items-center gap-4">
                        <h1 className="text-3xl font-bold tracking-tight">Unit Charge Details</h1>
                    </div>
                    <Card>
                        <CardContent className="py-8">
                            <ErrorLoading
                                title="Error loading unit charge"
                                subtitle={result?.data?.message || 'Failed to load this unit charge'}
                                icon={<Receipt />}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const { unitCharge } = result.data.payload;
    const currentAmount = unitCharge.currentPrice?.amount ?? 0;

    return (
        <div className="min-h-full bg-background">
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <Button variant="link" size="sm" className="px-0" asChild>
                                    <Link href={`/extra-charges/by-unit/${unitCharge.unit.id}`}>
                                        ← Back to {unitCharge.unit.name}
                                    </Link>
                                </Button>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap mb-2">
                                <h1 className="text-3xl font-bold tracking-tight">
                                    {unitCharge.extraCharge.name}
                                </h1>
                                <Badge 
                                    variant={unitCharge.isActive ? "default" : "destructive"} 
                                    className="font-normal"
                                >
                                    {unitCharge.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                                <Badge variant="secondary" className="font-normal">
                                    {formatFrequency(
                                        unitCharge.extraCharge.frequency.type,
                                        unitCharge.extraCharge.frequency.interval
                                    )}
                                </Badge>
                            </div>
                            <div className="mt-2 space-y-1">
                                <p className="text-muted-foreground">
                                    {unitCharge.unit.property.name} @ {unitCharge.unit.property.location}
                                </p>
                                {unitCharge.extraCharge.description && (
                                    <p className="text-sm text-muted-foreground">
                                        {unitCharge.extraCharge.description}
                                    </p>
                                )}
                                <div className="flex items-center gap-2 text-sm">
                                    <Receipt className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-muted-foreground">
                                        {unitCharge.stats.paymentsCount} {unitCharge.stats.paymentsCount === 1 ? 'payment' : 'payments'} recorded
                                    </span>
                                </div>
                            </div>
                        </div>
                        <RecordExtraChargePaymentDialog
                            unitExtraChargeId={unitCharge.id}
                            chargeName={unitCharge.extraCharge.name}
                            unitName={unitCharge.unit.name}
                            currentAmount={currentAmount}
                        >
                            <Button>
                                Record Payment
                            </Button>
                        </RecordExtraChargePaymentDialog>
                    </div>
                </div>

                {/* Summary Cards */}
                <StatsGrid>
                    <StatCard
                        title="Current Amount"
                        value={unitCharge.currentPrice ? formatCurrency(unitCharge.currentPrice.amount, 'Ksh') : '—'}
                        description={
                            unitCharge.currentPrice
                                ? `Since ${formatDate(new Date(unitCharge.currentPrice.effectiveSince))}`
                                : 'No current price'
                        }
                        icon={DollarSign}
                    />
                    <StatCard
                        title="Total Paid"
                        value={formatCurrency(unitCharge.stats.totalPaid, 'Ksh')}
                        description={`${unitCharge.stats.paymentsCount} ${unitCharge.stats.paymentsCount === 1 ? 'payment' : 'payments'}`}
                        icon={CircleDollarSign}
                    />
                    <StatCard
                        title="Price Changes"
                        value={unitCharge.stats.priceChanges}
                        description="Historical adjustments"
                        icon={TrendingUp}
                    />
                    <StatCard
                        title="Assigned Date"
                        value={formatDate(new Date(unitCharge.createdAt))}
                        description={
                            unitCharge.activeUntil && !unitCharge.isActive
                                ? `Ended ${formatDate(new Date(unitCharge.activeUntil))}`
                                : 'Still active'
                        }
                        icon={Calendar}
                    />
                </StatsGrid>

                {/* Payment History */}
                <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0">
                    <div className="sm:p-6 lg:p-8">
                        <CardHeader className="px-0">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Payment History ({unitCharge.stats.paymentsCount})</CardTitle>
                                    <CardDescription>
                                        All payments for this charge
                                    </CardDescription>
                                </div>
                                {unitCharge.priceHistory.length > 0 && (
                                    <PriceHistorySheet
                                        unitExtraChargeId={unitCharge.id}
                                        chargeName={unitCharge.extraCharge.name}
                                        unitName={unitCharge.unit.name}
                                    >
                                        <Button variant="outline" size="sm">
                                            View Price History
                                        </Button>
                                    </PriceHistorySheet>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="px-0">
                            {unitCharge.payments.length === 0 ? (
                                <div className="py-8">
                                    <Empty>
                                        <EmptyHeader>
                                            <EmptyMedia variant="icon">
                                                <Receipt />
                                            </EmptyMedia>
                                            <EmptyTitle>No payments recorded</EmptyTitle>
                                            <EmptyDescription>
                                                No payments have been made for this charge yet.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                        <EmptyContent>
                                            <RecordExtraChargePaymentDialog
                                                unitExtraChargeId={unitCharge.id}
                                                chargeName={unitCharge.extraCharge.name}
                                                unitName={unitCharge.unit.name}
                                                currentAmount={currentAmount}
                                            >
                                                <Button>
                                                    Record Payment
                                                </Button>
                                            </RecordExtraChargePaymentDialog>
                                        </EmptyContent>
                                    </Empty>
                                </div>
                            ) : (
                                <div className="rounded border sm:border-0">
                                    <div className="w-full overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Date & Time</TableHead>
                                                    <TableHead>Tenant</TableHead>
                                                    <TableHead className="text-right">Amount</TableHead>
                                                    <TableHead>Method</TableHead>
                                                    <TableHead className="hidden sm:table-cell">Type</TableHead>
                                                    <TableHead className="hidden md:table-cell">Reference</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {unitCharge.payments.map((payment) => (
                                                    <TableRow key={payment.id}>
                                                        <TableCell className="align-middle">
                                                            <div className="space-y-1">
                                                                <div className="font-medium">
                                                                    {formatDate(new Date(payment.paidAt))}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {formatTime(new Date(payment.paidAt))}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium">
                                                                    {payment.tenant.name}
                                                                </span>
                                                                {payment.tenancy.isActive && (
                                                                    <Badge variant="default" className="text-xs">
                                                                        Active
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle text-right">
                                                            <div className="font-semibold">
                                                                {formatCurrency(payment.amount, 'Ksh')}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            <Badge variant="secondary" className="font-normal">
                                                                {payment.method.replace(/_/g, ' ')}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="hidden sm:table-cell align-middle">
                                                            <span className="text-sm capitalize text-muted-foreground">
                                                                {payment.type.toLowerCase()}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell align-middle">
                                                            {payment.reference ? (
                                                                <div className="space-y-1">
                                                                    <div className="text-sm font-mono">
                                                                        {payment.reference}
                                                                    </div>
                                                                    {payment.description && (
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {payment.description}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </div>
                </Card>
            </div>
        </div>
    );
}
