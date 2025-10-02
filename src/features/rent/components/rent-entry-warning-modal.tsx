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
  range:{
    start:Date,
    end:Date
  }
}

export function RentEntryWarningModal({
  open,
  onCancel,
  onConfirm,
}: RentEntryWarningModalProps) {
  return (

    // you won't be able to assign different rents for the months [list them between range above]
  );
}
