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

interface RentEntryWarningModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function RentEntryWarningModal({
  open,
  onCancel,
  onConfirm,
}: RentEntryWarningModalProps) {
  return (
    <Dialog open={open} modal>
      <DialogContent
        className="max-w-md"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Critical: How Rent Entries Work
          </DialogTitle>
          <DialogDescription>
            Read this before creating a rent entry
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert className="border-destructive/50 bg-destructive/5">
            <AlertDescription className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-foreground">
                  One entry = One fixed amount for ALL months
                </p>
                <p className="text-muted-foreground mt-1">
                  The amount you set applies to every month until you create a
                  new entry
                </p>
              </div>

              <div className="pt-3 border-t">
                <p className="font-semibold text-foreground mb-2">
                  Need different amounts per month?
                </p>
                <p className="text-muted-foreground">
                  Create separate entries — one for each month with a different
                  amount
                </p>
              </div>

              <div className="pt-3 border-t border-destructive/20">
                <p className="font-semibold text-destructive mb-2">
                  ⚠️ You CANNOT edit individual months later
                </p>
                <p className="text-muted-foreground">
                  Once months are grouped, they stay grouped with the same
                  amount
                </p>
              </div>
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Go Back
          </Button>
          <Button type="button" onClick={onConfirm}>
            I Understand
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
