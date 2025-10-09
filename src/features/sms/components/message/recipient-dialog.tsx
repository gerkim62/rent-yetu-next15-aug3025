"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Check, Copy, Phone, User } from "lucide-react";
import { useState } from "react";

interface Recipient {
    id: number;
    name: string;
    phone: string;
}

interface RecipientDialogProps {
    recipient: Recipient;
    children: React.ReactNode;
}

export function RecipientDialog({ recipient, children }: RecipientDialogProps) {
    const [copied, setCopied] = useState(false);

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(recipient.phone);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy: ", err);
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-primary" />
                      </div>
                      Recipient Details
                  </DialogTitle>
                  <DialogDescription
                  className="text-left sr-only"
                  >
                      Contact information for {recipient.name}.
                  </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                  <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <div>
                          <h3 className="text-lg font-semibold text-foreground">{recipient.name}</h3>
                          <p className="text-sm text-muted-foreground">Message recipient</p>
                      </div>
                  </div>
                  <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-3">
                              <Phone className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium">{recipient.phone}</span>
                          </div>
                          <Button
                              variant="ghost"
                              size="sm"
                              onClick={copyToClipboard}
                              className="h-8 w-8 p-0"
                          >
                              {copied ? (
                                  <Check className="w-4 h-4 text-green-500" />
                              ) : (
                                  <Copy className="w-4 h-4" />
                              )}
                          </Button>
                      </div>
                  </div>
              </div>
          </DialogContent>
      </Dialog>
  );
}