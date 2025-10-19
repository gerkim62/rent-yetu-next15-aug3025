"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { eachMonthOfInterval, subMonths } from "date-fns";
import { zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { format } from "date-fns-tz";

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
    start: zonedStartOfMonth(range.start, LOCAL_TIMEZONE),
    end: zonedStartOfMonth(subMonths(range.end, 1), LOCAL_TIMEZONE)
  });

  const monthCount = months.length;

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Close previous Rent Period
          </AlertDialogTitle>
          <AlertDialogDescription className="sr-only">
            The previous rent period will be closed
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Alert className="border-destructive/20 bg-destructive/10">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-sm text-destructive">
            <p className="mb-2">
              The previous rent period will span across{" "}
              <strong>
                {monthCount} {monthCount === 1 ? "month" : "months"}
              </strong>
              .
            </p>
            <p>
             You won&apos;t be able to edit individual rents for these months
             after closing the period.
            </p>
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <p className="text-sm font-medium">Months in this period:</p>
          <div className="max-h-40 overflow-y-auto rounded-md border p-3">
            <ul className="space-y-1">
              {months.map((month) => (
                <li key={month.toISOString()} className="text-sm">
                  • {format(month, "MMMM yyyy", { timeZone: LOCAL_TIMEZONE })}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <AlertDialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={onConfirm}>
            Close Rent Period
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
