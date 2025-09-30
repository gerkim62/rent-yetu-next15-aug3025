"use client";

import * as React from "react";
import { useAction } from "next-safe-action/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { History, Calendar, Clock, ChevronRight, Pencil } from "lucide-react";
import { getUnitRentHistory } from "../actions/get-unit-rent-history";
import { EditRentModal } from "./edit-rent-modal";
import { Rent } from "../schemas/rent";
import { formatCurrency } from "@/lib/format";

type UnitWithProperty = {
  id: number;
  name: string;
  property: { id: number; name: string };
};

interface RentHistorySheetProps {
  children: React.ReactNode;
  unit: UnitWithProperty;
}

export function RentHistorySheet({ children, unit }: RentHistorySheetProps) {
  const [open, setOpen] = React.useState(false);
  const [rents, setRents] = React.useState<Rent[]>([]);

  const { execute } = useAction(getUnitRentHistory, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        setRents(data.payload);
      }
    },
  });

  React.useEffect(() => {
    if (open) {
      execute({ unitId: unit.id });
    }
  }, [open, unit.id, execute]);

  const formatDate = (date: Date | null) => {
    if (!date) return "Ongoing";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };



  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Rent History - {unit.name}
          </SheetTitle>
          <SheetDescription>
            Complete rent change history for this unit
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {rents.map((rent, index) => {
            const isActive =
              !rent.validUntil && new Date(rent.validFrom) <= new Date();
            const isFuture = new Date(rent.validFrom) > new Date();

            return (
              <Card
                key={rent.id}
                className={`${
                  isActive
                    ? "border-green-500"
                    : isFuture
                    ? "border-blue-500"
                    : ""
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <span className="text-2xl font-bold">
                          {formatCurrency(rent.amount, "Ksh")}
                        </span>
                        <div className="flex gap-2">
                          {isActive && (
                            <Badge className="bg-green-500 text-white">Active</Badge>
                          )}
                          {isFuture && (
                            <Badge className="bg-blue-500 text-white">Scheduled</Badge>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>
                            From: <strong>{formatDate(rent.validFrom)}</strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Until:{" "}
                            <strong>{formatDate(rent.validUntil)}</strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>Created: {formatDate(rent.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <EditRentModal rent={rent}>
                      <Button variant="ghost" size="sm" className="self-start sm:self-center">
                        <Pencil className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </EditRentModal>
                  </div>

                  {index < rents.length - 1 && (
                    <div className="flex items-center justify-center mt-6">
                      <ChevronRight className="w-5 h-5 text-muted-foreground transform rotate-90" />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
