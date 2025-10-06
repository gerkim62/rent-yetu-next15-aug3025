"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { User, Mail } from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface Recipient {
  name: string;
  phone: string;
  propertyName?: string;
  unitName?: string;
  arrears?: number;
}

interface RecipientsDialogProps {
  children: React.ReactNode;
  sender: {
    name: string;
    email: string;
  };
  recipients: Recipient[];
}

export function RecipientsDialog({
  children,
  sender,
  recipients,
}: RecipientsDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Message Recipients</DialogTitle>
          <DialogDescription asChild>
            <div className="flex items-center gap-2 flex-wrap">
                <span>
                    Sender
                </span>
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {sender.name}
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" />
                {sender.email}
              </span>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[60vh]">
          <div className="space-y-2">
            {recipients.map((recipient, idx) => (
              <div
                key={idx}
                className="p-3 border rounded-lg hover:bg-muted transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm text-foreground">
                      {recipient.name}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {recipient.phone}
                    </p>
                    {recipient.propertyName && (
                      <p className="text-xs text-muted-foreground">
                        {recipient.propertyName}{" "}
                        {recipient.unitName && `• ${recipient.unitName}`}
                      </p>
                    )}
                  </div>
                  {recipient.arrears && (
                    <Badge variant="destructive" className="ml-4 text-xs">
                      {formatCurrency(recipient.arrears, "Ksh")}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}