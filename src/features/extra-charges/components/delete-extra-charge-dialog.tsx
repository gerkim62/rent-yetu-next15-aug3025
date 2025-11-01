"use client";

import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/ui/action-button";
import { deleteExtraCharge } from "../actions/delete-extra-charge";

interface DeleteExtraChargeDialogProps {
  extraChargeId: number;
  extraChargeName: string;
  unitsAssigned: number;
}

export function DeleteExtraChargeDialog({
  extraChargeId,
  extraChargeName,
  unitsAssigned,
}: DeleteExtraChargeDialogProps) {
  const hasAssignedUnits = unitsAssigned > 0;

  return (
    <ActionButton
      action={async () => {
        return await deleteExtraCharge({ id: extraChargeId });
      }}
      requireAreYouSure={!hasAssignedUnits}
      areYouSureDescription={
        hasAssignedUnits ? (
          <span className="text-destructive font-medium">
            Cannot delete &quot;{extraChargeName}&quot; because it is currently
            assigned to {unitsAssigned} unit{unitsAssigned > 1 ? "s" : ""}.
            Please remove all unit assignments before deleting this extra
            charge.
          </span>
        ) : (
          <>
            Are you sure you want to delete &quot;{extraChargeName}&quot;? This
            action cannot be undone.
          </>
        )
      }
      yesText="Delete"
      variant="ghost"
      size="sm"
      className="h-8 w-8 p-0 text-destructive hover:text-destructive sm:h-8 sm:w-8"
    >
      <Trash2 className="h-4 w-4" />
      <span className="sr-only">Delete charge</span>
    </ActionButton>
  );
}
