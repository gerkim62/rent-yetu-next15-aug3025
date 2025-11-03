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
import { Building2, Calendar, CircleDollarSign, Clock, DollarSign, Home, Pencil, Plus, Receipt } from 'lucide-react';
import { getChargeUnits } from '@/features/extra-charges/server/get-charge-units';
import { getAvailableUnitsForCharge } from '@/features/extra-charges/server/get-available-units-for-charge';
import { UpdateChargesPriceBulkDialog } from '@/features/extra-charges/components/update-charge-prices-bulk-dialog';
import { SetChargeActiveUntilDialog } from '@/features/extra-charges/components/set-charge-active-until-dialog';
import { AssignChargeToUnitsDialog } from '@/features/extra-charges/components/assign-charge-to-units-dialog';
import { ErrorLoading, StatCard, StatsGrid } from '@/shared/components';
import { formatCurrency, formatDate } from '@/lib/format';
import { formatFrequency } from '@/features/extra-charges/utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface PageProps {
    params: Promise<{
        chargeId: string;
    }>;
}

export default async function Page({ params }: PageProps) {
    const { chargeId } = await params;
    const chargeIdNum = parseInt(chargeId, 10);

    if (isNaN(chargeIdNum)) {
        notFound();
    }

    const result = await getChargeUnits({ chargeId: chargeIdNum });
    const availableUnitsResult = await getAvailableUnitsForCharge({ chargeId: chargeIdNum });

    if (!result?.data?.success || !result?.data?.payload) {
        return (
            <div className="min-h-full bg-background">
                <div className="space-y-8">
                    <div className="flex flex-col items-center justify-between">
                        <div className="flex items-center justify-between gap-4 w-full">
                            <h1 className="text-3xl font-bold tracking-tight">Charge Details</h1>
                        </div>
                    </div>
                    <Card>
                        <CardContent className="py-8">
                            <ErrorLoading
                                title="Error loading charge details"
                                subtitle={result?.data?.message || 'Failed to load units for this charge'}
                                icon={<Receipt />}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const { charge, units } = result.data.payload;
    const availableUnits = availableUnitsResult?.data?.success
        ? availableUnitsResult.data.payload
        : [];

    const totalUnits = units.length;
    const totalAmount = units.reduce((sum, u) => sum + u.currentAmount, 0);
    const averageAmount = totalUnits > 0 ? totalAmount / totalUnits : 0;
    const totalPaid = units.reduce((sum, u) => sum + u.totalPaid, 0);

    return (
        <div className="min-h-full bg-background">
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold tracking-tight">{charge.name}</h1>
                            <Badge variant="secondary" className="font-normal">
                                {formatFrequency(charge.frequency.type, charge.frequency.interval)}
                            </Badge>
                        </div>
                        <div className="mt-2 space-y-1">
                            {charge.description && (
                                <p className="text-muted-foreground">
                                    {charge.description}
                                </p>
                            )}
                            <div className="flex items-center gap-2 text-sm">
                                <Receipt className="h-4 w-4 text-muted-foreground" />
                                <span className="text-muted-foreground">
                                    {totalUnits} {totalUnits === 1 ? 'unit' : 'units'} assigned
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 mt-4">
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/extra-charges/catalog">
                                    View Catalog
                                </Link>
                            </Button>
                            <AssignChargeToUnitsDialog
                                chargeId={charge.id}
                                chargeName={charge.name}
                                availableUnits={availableUnits}
                            >
                                <Button variant="outline" size="sm">
                                    <Plus className="h-4 w-4 mr-2" />
                                    Assign to Unit
                                </Button>
                            </AssignChargeToUnitsDialog>
                            {units.length > 0 && (
                                <UpdateChargesPriceBulkDialog
                                    chargeName={charge.name}
                                    frequencyType={charge.frequency.type}
                                    frequencyInterval={charge.frequency.interval}
                                    units={units.map((u) => ({
                                        id: u.id,
                                        unitId: u.unitId,
                                        unitName: u.unitName,
                                        propertyName: u.property.name,
                                        currentAmount: u.currentAmount,
                                        latestEffectiveDate: u.effectiveSince,
                                    }))}
                                >
                                    <Button variant="default" size="sm">
                                        <Pencil className="h-4 w-4 mr-2" />
                                        Update Prices
                                    </Button>
                                </UpdateChargesPriceBulkDialog>
                            )}
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <StatsGrid>
                    <StatCard
                        title="Units Assigned"
                        value={totalUnits}
                        description="Total assignments"
                        icon={Home}
                    />
                    <StatCard
                        title={charge.frequency.type === 'MONTH' ? 'Monthly Total' : 'Total Amount'}
                        value={formatCurrency(totalAmount, 'Ksh')}
                        description={`Across all units`}
                        icon={CircleDollarSign}
                    />
                    <StatCard
                        title="Average Amount"
                        value={formatCurrency(averageAmount, 'Ksh')}
                        description="Per unit"
                        icon={DollarSign}
                    />
                    <StatCard
                        title="Total Collected"
                        value={formatCurrency(totalPaid, 'Ksh')}
                        description="All-time payments"
                        icon={Building2}
                    />
                </StatsGrid>

                {/* Units Table */}
                <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0">
                    <div className="sm:p-6 lg:p-8">
                        <CardHeader className="px-0">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Assigned Units ({totalUnits})</CardTitle>
                                    <CardDescription>
                                        Units that have this charge assigned
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="px-0">
                            {units.length === 0 ? (
                                <div className="py-8">
                                    <Empty>
                                        <EmptyHeader>
                                            <EmptyMedia variant="icon">
                                                <Home />
                                            </EmptyMedia>
                                            <EmptyTitle>No units assigned</EmptyTitle>
                                            <EmptyDescription>
                                                This charge hasn&apos;t been assigned to any units yet. Assign it from the unit details page.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                        <EmptyContent>
                                            <Button asChild>
                                                <Link href="/extra-charges/by-unit">
                                                    Go to Units
                                                </Link>
                                            </Button>
                                        </EmptyContent>
                                    </Empty>
                                </div>
                            ) : (
                                <div className="rounded border sm:border-0">
                                    <div className="w-full overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Unit</TableHead>
                                                    <TableHead>Property</TableHead>
                                                        <TableHead>Status</TableHead>
                                                    <TableHead className="text-right">Current Amount</TableHead>
                                                    <TableHead className="text-right">Total Paid</TableHead>
                                                    <TableHead>Last Payment</TableHead>
                                                    <TableHead>Assigned Date</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {units.map((unit) => (
                                                    <TableRow key={unit.id}>
                                                        <TableCell className="align-middle">
                                                            <Button
                                                                variant="link"
                                                                className="px-0 h-auto font-medium"
                                                                asChild
                                                            >
                                                                <Link href={`/extra-charges/by-unit/${unit.unitId}`}>
                                                                    {unit.unitName}
                                                                </Link>
                                                            </Button>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            <div className="space-y-0.5">
                                                                <div className="font-medium">{unit.property.name}</div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    @ {unit.property.location}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            {unit.isActive ? (
                                                                <Badge variant="default" className="font-normal">
                                                                    Active
                                                                </Badge>
                                                            ) : (
                                                                <div className="space-y-1">
                                                                    <Badge variant="destructive" className="font-normal">
                                                                        Inactive
                                                                    </Badge>
                                                                    {unit.activeUntil && (
                                                                        <div className="text-xs text-muted-foreground">
                                                                            Ended {formatDate(new Date(unit.activeUntil))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-middle text-right">
                                                            <div className="font-semibold">
                                                                {formatCurrency(unit.currentAmount, 'Ksh')}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground mt-0.5">
                                                                Since {formatDate(new Date(unit.effectiveSince))}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle text-right">
                                                            {unit.totalPaid > 0 ? (
                                                                <div>
                                                                    <div className="font-semibold">
                                                                        {formatCurrency(unit.totalPaid, 'Ksh')}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground mt-0.5">
                                                                        {unit.paymentsCount} {unit.paymentsCount === 1 ? 'payment' : 'payments'}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">No payments</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            {unit.lastPayment ? (
                                                                <div className="space-y-1">
                                                                    <div className="font-medium text-sm">
                                                                        {formatCurrency(unit.lastPayment.amount, 'Ksh')}
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                                        <Calendar className="h-3 w-3" />
                                                                        {formatDate(new Date(unit.lastPayment.paidAt))}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            <div className="text-sm">
                                                                {formatDate(new Date(unit.assignedAt))}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="text-right align-middle">
                                                            <SetChargeActiveUntilDialog
                                                                unitExtraChargeId={unit.id}
                                                                chargeName={charge.name}
                                                                unitName={unit.unitName}
                                                                currentActiveUntil={unit.activeUntil ? new Date(unit.activeUntil) : null}
                                                            >
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className={
                                                                        unit.isActive
                                                                            ? ''
                                                                            : 'text-orange-600 hover:text-orange-700'
                                                                    }
                                                                >
                                                                    <Clock className="h-4 w-4 mr-2" />
                                                                    Set End Date
                                                                </Button>
                                                            </SetChargeActiveUntilDialog>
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
