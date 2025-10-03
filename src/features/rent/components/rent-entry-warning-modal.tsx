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

  const monthCount = months.length;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            Close Rent Period
          </DialogTitle>
          <DialogDescription className="sr-only">
            The previous rent period will be closed
          </DialogDescription>
        </DialogHeader>

        <Alert className="border-yellow-600/20 bg-yellow-50 dark:bg-yellow-900/10">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-sm text-yellow-800 dark:text-yellow-200">
            <p className="mb-2">
              The previous rent period spans across{" "}
              <strong>
                {monthCount} {monthCount === 1 ? "month" : "months"}
              </strong>
              .
            </p>
            <p>
              All months in this period will be grouped together and share the
              same rent amount. If you need to edit later, only the amount can
              be changed, and it will apply to all months in the group.
            </p>
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <p className="text-sm font-medium">Months in this period:</p>
          <div className="max-h-40 overflow-y-auto rounded-md border p-3">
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
            Confirm & Close Period
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
