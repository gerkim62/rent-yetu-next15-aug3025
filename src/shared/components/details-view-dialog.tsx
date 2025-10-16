
"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Info } from "lucide-react";
import { useState } from "react";

type Props = {
    title: string;
    description: string;
    children: React.ReactNode;
}

export default function DetailsViewDialog({ title, description, children }: Props) {
  const [open, setOpen] = useState(false);

    return (
      <div>
        <div
          className="__details-view-dialog-trigger"
          onClick={() => setOpen(true)}
        >
          {children}
        </div>
        <Dialog
          open={open}
          onOpenChange={setOpen}
        >
          <DialogTrigger
            className="__details-view-dialog-trigger [&:nth-child(2)]:hidden"
            asChild
          >
            {children}
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-left my-0 py-0 hidden">
                {title}
              </DialogTitle>
              <DialogDescription className="text-left sr-only">
                {description}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                  <Info className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                  <p className="text-sm text-muted-foreground">Details view</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm">{description}</p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
}