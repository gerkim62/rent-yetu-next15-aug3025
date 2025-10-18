"use client"

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { CreatedUnitResult, SkippedUnitResult } from '../../actions/bulk-add-unit';

interface BulkAddResultsDialogProps {
    open: boolean;
    close: () => void;
    created: CreatedUnitResult[];
    skipped: SkippedUnitResult[];
}

export default function BulkAddResultsDialog({
    open,
    close,
    created,
    skipped,
}: BulkAddResultsDialogProps) {
    const downloadCSV = (units: (CreatedUnitResult | SkippedUnitResult)[], type: 'added' | 'skipped') => {
        const headers = ['unit_name', 'rent_amount', 'tenant_name', 'tenant_email', 'tenant_phone', 'tenant_balance'];
        const csvContent = [
            headers.join(','),
            ...units.map((unit) => {
                const rentAmount = unit.rent?.amount || '';
                const tenantName = unit.tenant?.name || '';
                const tenantEmail = unit.tenant?.email || '';
                const tenantPhone = unit.tenant?.phone || '';
                const tenantBalance = unit.tenant?.balance !== undefined ? unit.tenant.balance : '';

                return [
                    `"${unit.name}"`,
                    rentAmount,
                    tenantName ? `"${tenantName}"` : '',
                    tenantEmail ? `"${tenantEmail}"` : '',
                    tenantPhone ? `"${tenantPhone}"` : '',
                    tenantBalance,
                ].join(',');
            }),
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `units-${type}-${timestamp}.csv`;

        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderTable = (units: (CreatedUnitResult | SkippedUnitResult)[], showReason = false) => {
        const displayUnits = units.slice(0, 5);
        const hasMore = units.length > 5;

        return (
            <div className="space-y-4">
                <div className="rounded-md border">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="min-w-[150px]">Unit Name</TableHead>
                                    <TableHead className="min-w-[120px]">Rent</TableHead>
                                    <TableHead className="min-w-[150px]">Tenant Name</TableHead>
                                    <TableHead className="min-w-[180px]">Email</TableHead>
                                    <TableHead className="min-w-[130px]">Phone</TableHead>
                                    {showReason && <TableHead className="min-w-[200px]">Reason</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {displayUnits.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={showReason ? 6 : 5} className="text-center text-muted-foreground">
                                            No units
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    displayUnits.map((unit, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="font-medium">{unit.name}</TableCell>
                                            <TableCell>
                                                {unit.rent?.amount ? formatCurrency(unit.rent.amount, "KES") : '-'}
                                            </TableCell>
                                            <TableCell>
                                                {unit.tenant?.name || '-'}
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                {unit.tenant?.email || '-'}
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                {unit.tenant?.phone || '-'}
                                            </TableCell>
                                            {showReason && (
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {("reason" in unit) ? unit.reason : "No reason provided"}
                                                    </span>
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                {hasMore && (
                    <p className="text-sm text-muted-foreground">
                        Showing 5 of {units.length} units. Download CSV to see all.
                    </p>
                )}
            </div>
        );
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && close()}>
            <DialogContent className="max-h-[97vh] overflow-auto">
                <DialogHeader>
                    <DialogTitle>Bulk Add Results</DialogTitle>
                    <DialogDescription>
                        {created.length} unit{created.length !== 1 ? 's' : ''} added successfully
                        {skipped.length > 0 && `, ${skipped.length} skipped`}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-hidden">
                    <Tabs defaultValue="added" className="flex flex-col h-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="added">
                                Added ({created.length})
                            </TabsTrigger>
                            <TabsTrigger value="skipped">
                                Skipped ({skipped.length})
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="added" className="space-y-4 overflow-y-auto flex-1 mt-4">
                            {renderTable(created)}
                            {created.length > 0 && (
                                <Button
                                    onClick={() => downloadCSV(created, 'added')}
                                    variant="outline"
                                    className="w-full"
                                >
                                    <Download className="mr-2 h-4 w-4" />
                                    Download Added Units CSV
                                </Button>
                            )}
                        </TabsContent>

                        <TabsContent value="skipped" className="space-y-4 overflow-y-auto flex-1 mt-4">
                            {renderTable(skipped, true)}
                            {skipped.length > 0 && (
                                <Button
                                    onClick={() => downloadCSV(skipped, 'skipped')}
                                    variant="outline"
                                    className="w-full"
                                >
                                    <Download className="mr-2 h-4 w-4" />
                                    Download Skipped Units CSV
                                </Button>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>

                <DialogFooter>
                    <Button onClick={close}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}