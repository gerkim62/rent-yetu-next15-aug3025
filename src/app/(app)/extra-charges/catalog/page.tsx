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
import { Building2, CircleDollarSign, Pencil, Plus, Receipt } from 'lucide-react';
import { getExtraCharges } from '@/features/extra-charges/server/get-extra-charges';
import { UpsertExtraCharge } from '@/features/extra-charges/components/upsert-extra-charge';
import { DeleteExtraChargeDialog } from '@/features/extra-charges/components/delete-extra-charge-dialog';
import { formatFrequency } from '@/features/extra-charges/utils';
import { ErrorLoading, StatCard, StatsGrid } from '@/shared/components';
import Link from 'next/link';

export default async function Page() {
    const result = await getExtraCharges();

    if (!result?.data?.success || !result?.data?.payload) {
        return (
            <div className="min-h-full bg-background">
                <div className="space-y-8">
                    <div className="flex flex-col items-center justify-between">
                        <div className="flex items-center justify-between gap-4 w-full">
                            <h1 className="text-3xl font-bold tracking-tight">Extra Charges</h1>
                        </div>
                    </div>
                    <Card>
                        <CardContent className="py-8">
                            <ErrorLoading
                                title="Error loading extra charges"
                                subtitle={result?.data?.message || 'Failed to load extra charges'}
                                icon={<Receipt />}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const extraCharges = result.data.payload;

    const totalCharges = extraCharges.length;
    const totalUnitsAssigned = extraCharges.reduce((sum, charge) => sum + charge.unitsAssigned, 0);
    const oneTimeCharges = extraCharges.filter((c) => c.frequency.type === 'ONCE').length;
    const recurringCharges = extraCharges.filter((c) => c.frequency.type !== 'ONCE').length;

    return (
        <div className="min-h-full bg-background">
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col items-center justify-between">
                    <div className="flex items-center justify-between gap-4 w-full">
                        <h1 className="text-3xl font-bold tracking-tight">Extra Charges</h1>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" asChild>
                                <Link href="/extra-charges/by-unit">
                                    View by Unit
                                </Link>
                            </Button>
                            <UpsertExtraCharge>
                                <Button>
                                    <Plus className="h-4 w-4" />
                                    Add Charge
                                </Button>
                            </UpsertExtraCharge>
                        </div>
                    </div>
                    <p className="hidden md:block text-muted-foreground mt-1 w-full">
                        Manage additional charges for your properties
                    </p>
                </div>

                {/* Summary Cards */}
                <StatsGrid>
                    <StatCard
                        title="Total Charges"
                        value={totalCharges}
                        description={`${recurringCharges} recurring, ${oneTimeCharges} one-time`}
                        icon={Receipt}
                    />
                    <StatCard
                        title="Units Assigned"
                        value={totalUnitsAssigned}
                        description="Total charge assignments"
                        icon={Building2}
                    />
                    <StatCard
                        title="Recurring Charges"
                        value={recurringCharges}
                        description="Active recurring charges"
                        icon={CircleDollarSign}
                    />
                    <StatCard
                        title="One-Time Charges"
                        value={oneTimeCharges}
                        description="One-time charge types"
                        icon={Receipt}
                    />
                </StatsGrid>

                {/* Charges Table */}
                <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0">
                    <div className="sm:p-6 lg:p-8">
                        <CardHeader className="px-0">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Charge Catalog ({totalCharges})</CardTitle>
                                    <CardDescription>
                                        Manage your extra charge types
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="px-0">
                            {extraCharges.length === 0 ? (
                                <div className="py-8">
                                    <Empty>
                                        <EmptyHeader>
                                            <EmptyMedia variant="icon">
                                                <Receipt />
                                            </EmptyMedia>
                                            <EmptyTitle>No extra charges found</EmptyTitle>
                                            <EmptyDescription>
                                                Get started by creating your first extra charge type.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                        <EmptyContent>
                                            <UpsertExtraCharge>
                                                <Button>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Add Charge
                                                </Button>
                                            </UpsertExtraCharge>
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
                                                    <TableHead>Units Assigned</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {extraCharges.map((charge) => (
                                                    <TableRow key={charge.id}>
                                                        <TableCell className="align-middle">
                                                            <div className="space-y-1">
                                                                <Button
                                                                    variant="link"
                                                                    className="px-0 h-auto font-medium"
                                                                    asChild
                                                                >
                                                                    <Link href={`/extra-charges/by-charge/${charge.id}`}>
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
                                                            {charge.unitsAssigned > 0 ? (
                                                                <Button
                                                                    variant="link"
                                                                    className="px-0 h-auto"
                                                                    asChild
                                                                >
                                                                    <Link href={`/extra-charges/by-charge/${charge.id}`}>
                                                                        <div className="flex items-center gap-1.5">
                                                                            <span className="font-medium">{charge.unitsAssigned}</span>
                                                                            <span className="text-xs text-muted-foreground">
                                                                                {charge.unitsAssigned === 1 ? 'unit' : 'units'}
                                                                            </span>
                                                                        </div>
                                                                    </Link>
                                                                </Button>
                                                            ) : (
                                                                <span className="text-sm text-muted-foreground">No units</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-right align-middle">
                                                            <div className="flex items-center gap-1 sm:gap-2 justify-end">
                                                                <UpsertExtraCharge extraCharge={charge}>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-8 w-8 p-0 sm:h-8 sm:w-8"
                                                                    >
                                                                        <Pencil className="h-4 w-4" />
                                                                        <span className="sr-only">Edit charge</span>
                                                                    </Button>
                                                                </UpsertExtraCharge>
                                                                <DeleteExtraChargeDialog
                                                                    extraChargeId={charge.id}
                                                                    extraChargeName={charge.name}
                                                                    unitsAssigned={charge.unitsAssigned}
                                                                />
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
