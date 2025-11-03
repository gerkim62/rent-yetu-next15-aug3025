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
import { Clock, EllipsisVertical } from 'lucide-react';
import { SetChargeActiveUntilDialog } from './set-charge-active-until-dialog';

interface UnitChargeActionsMenuProps {
    unitExtraChargeId: number;
    chargeName: string;
    unitName: string;
    currentActiveUntil: Date | null;
    isActive: boolean;
}

export function UnitChargeActionsMenu({
    unitExtraChargeId,
    chargeName,
    unitName,
    currentActiveUntil,
    isActive,
}: UnitChargeActionsMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <EllipsisVertical className="h-4 w-4" />
                    <span className="sr-only">Open actions menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />

                <SetChargeActiveUntilDialog
                    unitExtraChargeId={unitExtraChargeId}
                    chargeName={chargeName}
                    unitName={unitName}
                    currentActiveUntil={currentActiveUntil}
                >
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Clock className={`mr-2 h-4 w-4 ${isActive ? '' : 'text-orange-600'}`} />
                        <span>Set End Date</span>
                    </DropdownMenuItem>
                </SetChargeActiveUntilDialog>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
