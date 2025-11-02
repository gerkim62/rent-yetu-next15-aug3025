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
import { Clock, DollarSign, History, MoreVertical, PlusIcon, Receipt } from 'lucide-react';
import { PriceHistorySheet } from './price-history-sheet';
import { UpdateChargePriceDialog } from './update-charge-price-dialog';
import { RecordExtraChargePaymentDialog } from './record-extra-charge-payment-dialog';
import { SetChargeActiveUntilDialog } from './set-charge-active-until-dialog';
import { PaymentHistorySheet } from './payment-history-sheet';

interface ChargeActionsMenuProps {
  charge: {
    id: number;
    name: string;
    currentAmount: number;
    activeUntil: Date | string | null;
    isActive: boolean;
  };
  unitName: string;
}

export function ChargeActionsMenu({ charge, unitName }: ChargeActionsMenuProps) {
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
        
        <RecordExtraChargePaymentDialog
          unitExtraChargeId={charge.id}
          chargeName={charge.name}
          unitName={unitName}
          currentAmount={charge.currentAmount}
        >
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <DollarSign className="mr-2 h-4 w-4 text-green-600" />
            <span>Record Payment</span>
          </DropdownMenuItem>
        </RecordExtraChargePaymentDialog>
        
        <UpdateChargePriceDialog
          unitExtraChargeId={charge.id}
          chargeName={charge.name}
          unitName={unitName}
          currentAmount={charge.currentAmount}
        >
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <PlusIcon className="mr-2 h-4 w-4" />
            <span>Update Price</span>
          </DropdownMenuItem>
        </UpdateChargePriceDialog>
        
        <DropdownMenuSeparator />
        
        <PriceHistorySheet
          unitExtraChargeId={charge.id}
          chargeName={charge.name}
          unitName={unitName}
        >
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <History className="mr-2 h-4 w-4" />
            <span>Price History</span>
          </DropdownMenuItem>
        </PriceHistorySheet>
        
              <PaymentHistorySheet
                  unitExtraChargeId={charge.id}
                  chargeName={charge.name}
                  unitName={unitName}
              >
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      <Receipt className="mr-2 h-4 w-4" />
                      <span>Payment History</span>
                  </DropdownMenuItem>
              </PaymentHistorySheet>

              <DropdownMenuSeparator />

        <SetChargeActiveUntilDialog
          unitExtraChargeId={charge.id}
          chargeName={charge.name}
          unitName={unitName}
          currentActiveUntil={charge.activeUntil ? new Date(charge.activeUntil) : null}
        >
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <Clock className="mr-2 h-4 w-4" />
            <span>Set End Date</span>
          </DropdownMenuItem>
        </SetChargeActiveUntilDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
