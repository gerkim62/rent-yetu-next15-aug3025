"use client";

import { ActionButton } from "@/components/ui/action-button";
import { waiveRentBalance } from "../actions/waive-rent-balance";
import { DollarSign } from "lucide-react";

interface WaiveRentBalanceButtonProps {
  tenancyId: number;
  tenantName: string;
  arrearsAmount: number;
}

export function WaiveRentBalanceButton({
  tenancyId,
  tenantName,
  arrearsAmount,
}: WaiveRentBalanceButtonProps) {
  return (
    <ActionButton
      action={async () => {
        return waiveRentBalance({ tenancyId });
      }}
      requireAreYouSure={true}
          areYouSureDescription={`This will waive the outstanding rent balance of ${arrearsAmount} for tenant '${tenantName}'. You can find a list of all waivers in the Discounts page.`}
      yesText="Waive Balance"
      cancelText="Cancel"
      variant="outline"
      size="sm"
      className="h-6 px-2 text-xs w-min border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
    >
      <DollarSign className="h-3 w-3" />
      Waive
    </ActionButton>
  );
}