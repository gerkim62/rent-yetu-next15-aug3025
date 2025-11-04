'use client';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AssignChargeToUnitDialog } from './assign-charge-to-unit-dialog';
import { UpdateUnitChargesPriceDialog } from './update-unit-charges-price-dialog';
import { EndUnitChargesDialog } from './end-unit-charges-dialog';
import { DollarSign, Eye, MoreVertical, PlusCircle, XCircle } from 'lucide-react';
import Link from 'next/link';

interface UnitActionsMenuProps {
    unitId: number;
    unitName: string;
    chargesCount: number;
    activeChargesCount: number;
    availableCharges: Array<{
        id: number;
        name: string;
        description: string | null;
    }>;
    charges: Array<{
        id: number;
        name: string;
        currentAmount: number;
    }>;
}

export function UnitActionsMenu({
    unitId,
    unitName,
    chargesCount,
    activeChargesCount,
    availableCharges,
    charges,
}: UnitActionsMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical className="h-4 w-4" />
                    <span className="sr-only">Open actions menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />

                <AssignChargeToUnitDialog
                    unitId={unitId}
                    unitName={unitName}
                    availableCharges={availableCharges}
                >
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        <span>Assign New Charge</span>
                    </DropdownMenuItem>
                </AssignChargeToUnitDialog>

                <UpdateUnitChargesPriceDialog 
                    unitId={unitId} 
                    unitName={unitName}
                    charges={charges}
                >
                    <DropdownMenuItem
                        onSelect={(e) => e.preventDefault()}
                        disabled={chargesCount === 0}
                    >
                        <DollarSign className="mr-2 h-4 w-4" />
                        <span>Update All Prices</span>
                    </DropdownMenuItem>
                </UpdateUnitChargesPriceDialog>

                <EndUnitChargesDialog
                    unitId={unitId}
                    unitName={unitName}
                    activeChargesCount={activeChargesCount}
                >
                    <DropdownMenuItem
                        onSelect={(e) => e.preventDefault()}
                        disabled={activeChargesCount === 0}
                    >
                        <XCircle className="mr-2 h-4 w-4 text-destructive" />
                        <span>End All Active Charges</span>
                    </DropdownMenuItem>
                </EndUnitChargesDialog>

                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                    <Link href={`/extra-charges/by-unit/${unitId}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        <span>View All Charges</span>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
