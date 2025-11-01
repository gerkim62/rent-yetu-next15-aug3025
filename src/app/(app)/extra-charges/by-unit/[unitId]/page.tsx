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
import { Calendar, CircleDollarSign, Clock, DollarSign, History, Plus, PlusIcon, Receipt } from 'lucide-react';
import { getUnitCharges } from '@/features/extra-charges/server/get-unit-charges';
import { AssignChargeToUnitDialog } from '@/features/extra-charges/components/assign-charge-to-unit-dialog';
import { UpdateChargePriceDialog } from '@/features/extra-charges/components/update-charge-price-dialog';
import { PriceHistorySheet } from '@/features/extra-charges/components/price-history-sheet';
import { SetChargeActiveUntilDialog } from '@/features/extra-charges/components/set-charge-active-until-dialog';
import { ErrorLoading, StatCard, StatsGrid } from '@/shared/components';
import { formatCurrency, formatDate } from '@/lib/format';
import { formatFrequency } from '@/features/extra-charges/utils';
import { notFound } from 'next/navigation';
import Link from 'next/link';

interface PageProps {
    params: Promise<{
        unitId: string;
    }>;
}

export default async function Page({ params }: PageProps) {
    const { unitId } = await params;
    const unitIdNum = parseInt(unitId, 10);

    if (isNaN(unitIdNum)) {
        notFound();
    }

    const result = await getUnitCharges({ unitId: unitIdNum });

    if (!result?.data?.success || !result?.data?.payload) {
        return (
            <div className="min-h-full bg-background">
                <div className="space-y-8">
                    <div className="flex items-center gap-4">
                        <h1 className="text-3xl font-bold tracking-tight">Unit Charges</h1>
                    </div>
                    <Card>
                        <CardContent className="py-8">
                            <ErrorLoading
                                title="Error loading unit charges"
                                subtitle={result?.data?.message || 'Failed to load charges for this unit'}
                                icon={<Receipt />}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const { unit, charges, availableCharges } = result.data.payload;

    const totalCharges = charges.length;
    const monthlyTotal = charges
        .filter((c) => c.frequency.type === 'MONTH')
        .reduce((sum, c) => sum + c.currentAmount, 0);
    const oneTimeTotal = charges
        .filter((c) => c.frequency.type === 'ONCE')
        .reduce((sum, c) => sum + c.currentAmount, 0);
    const totalPaid = charges.reduce((sum, c) => sum + c.totalPaid, 0);

    return (
        <div className="min-h-full bg-background">
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                            <h1 className="text-3xl font-bold tracking-tight">{unit.name}</h1>
                            <div className="mt-2 space-y-1">
                                <p className="text-muted-foreground">
                                    {unit.property.name} @ {unit.property.location}
                                </p>
                                <div className="flex items-center gap-2 text-sm">
                                    <Receipt className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-muted-foreground">
                                        {totalCharges} {totalCharges === 1 ? 'charge' : 'charges'} assigned
                                    </span>
                                </div>
                            </div>
                        </div>
                        <AssignChargeToUnitDialog
                            unitId={unit.id}
                            unitName={unit.name}
                            availableCharges={availableCharges}
                        >
                            <Button>
                                <Plus className="h-4 w-4" />
                                Assign Charge
                            </Button>
                        </AssignChargeToUnitDialog>
                    </div>
                </div>

                {/* Summary Cards */}
                <StatsGrid>
                    <StatCard
                        title="Total Charges"
                        value={totalCharges}
                        description="Assigned to this unit"
                        icon={Receipt}
                    />
                    <StatCard
                        title="Monthly Charges"
                        value={formatCurrency(monthlyTotal, 'Ksh')}
                        description="Recurring monthly"
                        icon={CircleDollarSign}
                    />
                    <StatCard
                        title="One-Time Charges"
                        value={formatCurrency(oneTimeTotal, 'Ksh')}
                        description="Total one-time"
                        icon={DollarSign}
                    />
                    <StatCard
                        title="Total Paid"
                        value={formatCurrency(totalPaid, 'Ksh')}
                        description="All-time payments"
                        icon={DollarSign}
                    />
                </StatsGrid>

                {/* Charges Table */}
                <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0">
                    <div className="sm:p-6 lg:p-8">
                        <CardHeader className="px-0">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Assigned Charges ({totalCharges})</CardTitle>
                                    <CardDescription>
                                        Extra charges for this unit
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="px-0">
                            {charges.length === 0 ? (
                                <div className="py-8">
                                    <Empty>
                                        <EmptyHeader>
                                            <EmptyMedia variant="icon">
                                                <Receipt />
                                            </EmptyMedia>
                                            <EmptyTitle>No charges assigned</EmptyTitle>
                                            <EmptyDescription>
                                                This unit doesn&apos;t have any extra charges yet. Assign charges from your catalog.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                        <EmptyContent>
                                            <AssignChargeToUnitDialog
                                                unitId={unit.id}
                                                unitName={unit.name}
                                                availableCharges={availableCharges}
                                            >
                                                <Button>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Assign Charge
                                                </Button>
                                            </AssignChargeToUnitDialog>
                                        </EmptyContent>
                                    </Empty>
                                </div>
                            ) : (
                                <div className="rounded border sm:border-0">
                                    <div className="w-full overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Charge Name</TableHead>
                                                    <TableHead>Frequency</TableHead>
                                                        <TableHead>Status</TableHead>
                                                    <TableHead className="text-right">Current Amount</TableHead>
                                                    <TableHead className="text-right">Total Paid</TableHead>
                                                    <TableHead>Last Payment</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {charges.map((charge) => (
                                                    <TableRow key={charge.id}>
                                                        <TableCell className="align-middle">
                                                            <div className="space-y-1">
                                                                <Button
                                                                    variant="link"
                                                                    className="px-0 h-auto font-medium"
                                                                    asChild
                                                                >
                                                                    <Link href={`/extra-charges/by-charge/${charge.extraChargeId}`}>
                                                                        {charge.name}
                                                                    </Link>
                                                                </Button>
                                                                {charge.description && (
                                                                    <div className="text-sm text-muted-foreground">
                                                                        {charge.description}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            <Badge variant="secondary" className="font-normal">
                                                                {formatFrequency(charge.frequency.type, charge.frequency.interval)}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            {charge.isActive ? (
                                                                <Badge variant="default" className="font-normal">
                                                                    Active
                                                                </Badge>
                                                            ) : (
                                                                <div className="space-y-1">
                                                                    <Badge variant="destructive" className="font-normal">
                                                                        Expired
                                                                    </Badge>
                                                                    {charge.activeUntil && (
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {formatDate(new Date(charge.activeUntil))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-middle text-right">
                                                            <div className="font-semibold">
                                                                {formatCurrency(charge.currentAmount, 'Ksh')}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground mt-0.5">
                                                                Since {formatDate(new Date(charge.effectiveSince))}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle text-right">
                                                            {charge.totalPaid > 0 ? (
                                                                <div>
                                                                    <div className="font-semibold">
                                                                        {formatCurrency(charge.totalPaid, 'Ksh')}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground mt-0.5">
                                                                        {charge.paymentsCount} {charge.paymentsCount === 1 ? 'payment' : 'payments'}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">No payments</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            {charge.lastPayment ? (
                                                                <div className="space-y-1">
                                                                    <div className="font-medium text-sm">
                                                                        {formatCurrency(charge.lastPayment.amount, 'Ksh')}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                                        <Calendar className="h-3 w-3" />
                                                                        {formatDate(new Date(charge.lastPayment.paidAt))}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-right align-middle">
                                                            <div className="flex items-center justify-end gap-1">
                                                                <PriceHistorySheet
                                                                    unitExtraChargeId={charge.id}
                                                                    chargeName={charge.name}
                                                                    unitName={unit.name}
                                                                >
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                    >
                                                                        <History className="h-4 w-4 mr-2" />
                                                                        Price History
                                                                    </Button>
                                                                </PriceHistorySheet>
                                                                <UpdateChargePriceDialog
                                                                    unitExtraChargeId={charge.id}
                                                                    chargeName={charge.name}
                                                                    unitName={unit.name}
                                                                    currentAmount={charge.currentAmount}
                                                                >
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                    >
                                                                        <PlusIcon className="h-4 w-4 mr-2" />
                                                                        Update Price
                                                                    </Button>
                                                                </UpdateChargePriceDialog>
                                                                <SetChargeActiveUntilDialog
                                                                    unitExtraChargeId={charge.id}
                                                                    chargeName={charge.name}
                                                                    unitName={unit.name}
                                                                    currentActiveUntil={charge.activeUntil ? new Date(charge.activeUntil) : null}
                                                                >
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className={
                                                                            charge.isActive
                                                                                ? ''
                                                                                : 'text-orange-600 hover:text-orange-700'
                                                                        }
                                                                    >
                                                                        <Clock className="h-4 w-4 mr-2" />
                                                                        Set Expiry
                                                                    </Button>
                                                                </SetChargeActiveUntilDialog>
                                                            </div>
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
