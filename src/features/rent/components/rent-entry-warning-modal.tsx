"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { format, eachMonthOfInterval, startOfMonth, subMonths } from "date-fns";

interface RentEntryWarningModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  range: {
    start: Date;
    end: Date;
  };
}

export function RentEntryWarningModal({
  open,
  onCancel,
  onConfirm,
  range,
}: RentEntryWarningModalProps) {
  const months = eachMonthOfInterval({
    start: startOfMonth(range.start),
    end: startOfMonth(subMonths(range.end, 1)),
  });

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            Rent Change Confirmation
          </DialogTitle>
          <DialogDescription>
            This change will affect multiple months
          </DialogDescription>
        </DialogHeader>

        <Alert className="border-yellow-600/20 bg-yellow-50 dark:bg-yellow-900/10">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-sm text-yellow-800 dark:text-yellow-200">
            You won&apos;t be able to assign different rent amounts for the
            following months:
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <p className="text-sm font-medium">Affected Months:</p>
          <div className="max-h-48 overflow-y-auto rounded-md border p-3">
            <ul className="space-y-1">
              {months.map((month) => (
                <li key={month.toISOString()} className="text-sm">
                  • {format(month, "MMMM yyyy")}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={onConfirm}>
            Confirm Change
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
