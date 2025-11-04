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
import { Building2, CircleDollarSign, DollarSign, Home } from 'lucide-react';
import { getUnitsWithCharges } from '@/features/extra-charges/server/get-units-with-charges';
import { UnitActionsMenu } from '@/features/extra-charges/components/unit-actions-menu';
import { ErrorLoading, StatCard, StatsGrid } from '@/shared/components';
import { formatCurrency } from '@/lib/format';
import Link from 'next/link';

export default async function Page() {
    const result = await getUnitsWithCharges();

    if (!result?.data?.success || !result?.data?.payload) {
        return (
            <div className="min-h-full bg-background">
                <div className="space-y-8">
                    <div className="flex flex-col items-center justify-between">
                        <div className="flex items-center justify-between gap-4 w-full">
                            <h1 className="text-3xl font-bold tracking-tight">Extra Charges by Unit</h1>
                        </div>
                    </div>
                    <Card>
                        <CardContent className="py-8">
                            <ErrorLoading
                                title="Error loading units"
                                subtitle={result?.data?.message || 'Failed to load units with charges'}
                                icon={<Home />}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const units = result.data.payload;

    const totalUnits = units.length;
    const unitsWithCharges = units.filter((u) => u.chargesCount > 0).length;
    const totalMonthlyCharges = units.reduce((sum, u) => sum + u.monthlyChargesTotal, 0);
    const totalOneTimeCharges = units.reduce((sum, u) => sum + u.oneTimeChargesTotal, 0);

    return (
        <div className="min-h-full bg-background">
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col items-center justify-between">
                    <div className="flex items-center justify-between gap-4 w-full">
                        <h1 className="text-3xl font-bold tracking-tight">Units</h1>
                        <Button variant="outline" asChild>
                            <Link href="/extra-charges">
                                View Charges
                            </Link>
                        </Button>
                    </div>
                    <p className="hidden md:block text-muted-foreground mt-1 w-full">
                        View and manage charges for each unit
                    </p>
                </div>                {/* Summary Cards */}
                <StatsGrid>
                    <StatCard
                        title="Total Units"
                        value={totalUnits}
                        description={`${unitsWithCharges} with charges`}
                        icon={Home}
                    />
                    <StatCard
                        title="Units with Charges"
                        value={unitsWithCharges}
                        description="Have assigned charges"
                        icon={Building2}
                    />
                    <StatCard
                        title="Monthly Charges"
                        value={formatCurrency(totalMonthlyCharges, 'Ksh')}
                        description="Total recurring monthly"
                        icon={CircleDollarSign}
                    />
                    <StatCard
                        title="One-Time Charges"
                        value={formatCurrency(totalOneTimeCharges, 'Ksh')}
                        description="Total one-time charges"
                        icon={DollarSign}
                    />
                </StatsGrid>

                {/* Units Table */}
                <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0">
                    <div className="sm:p-6 lg:p-8">
                        <CardHeader className="px-0">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Units ({totalUnits})</CardTitle>
                                    <CardDescription>
                                        Click on a unit to manage its charges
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
                                            <EmptyTitle>No units found</EmptyTitle>
                                            <EmptyDescription>
                                                Create units in your properties to assign charges.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                        <EmptyContent>
                                            <Button asChild>
                                                <Link href="/units">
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
                                                    <TableHead>Charges</TableHead>
                                                    <TableHead className="text-right">Monthly Total</TableHead>
                                                    <TableHead className="text-right">One-Time Total</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {units.map((unit) => (
                                                    <TableRow key={unit.id} className="group">
                                                        <TableCell className="align-middle">
                                                            <Button
                                                                variant="link"
                                                                className="px-0 h-auto font-medium"
                                                                asChild
                                                            >
                                                                <Link href={`/extra-charges/by-unit/${unit.id}`}>
                                                                    {unit.name}
                                                                </Link>
                                                            </Button>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium">{unit.property.name}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    @ {unit.property.location}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="align-middle">
                                                            {unit.chargesCount > 0 ? (
                                                                <Badge variant="secondary" className="font-normal">
                                                                    {unit.chargesCount} {unit.chargesCount === 1 ? 'charge' : 'charges'}
                                                                </Badge>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">No charges</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-middle text-right">
                                                            {unit.monthlyChargesTotal > 0 ? (
                                                                <span className="font-medium">
                                                                    {formatCurrency(unit.monthlyChargesTotal, 'Ksh')}
                                                                </span>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-middle text-right">
                                                            {unit.oneTimeChargesTotal > 0 ? (
                                                                <span className="font-medium">
                                                                    {formatCurrency(unit.oneTimeChargesTotal, 'Ksh')}
                                                                </span>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-right align-middle">
                                                            <UnitActionsMenu
                                                                unitId={unit.id}
                                                                unitName={unit.name}
                                                                chargesCount={unit.chargesCount}
                                                                activeChargesCount={unit.activeChargesCount}
                                                                availableCharges={unit.availableCharges}
                                                                charges={unit.charges}
                                                            />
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
