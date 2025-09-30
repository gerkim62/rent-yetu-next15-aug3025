"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AlertCircle, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { bulkAddRent } from "../actions/bulk-add-rent";
import { bulkAddRentSchema } from "../schemas/rent";
import { getUnitsForProperty } from "../actions/get-units-for-property";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type InputType = z.input<typeof bulkAddRentSchema>;

interface BulkAddRentModalProps {
  children: React.ReactNode;
  propertyId: string;
}

type UnitWithProperty = {
  id: number;
  name: string;
  property: { id: number; name: string };
  rentHistory: { amount: number }[];
};

export function BulkAddRentModal({
  children,
  propertyId,
}: BulkAddRentModalProps) {
  const [open, setOpen] = React.useState(false);
  const [units, setUnits] = React.useState<UnitWithProperty[]>([]);
  const [selectedUnits, setSelectedUnits] = React.useState<number[]>([]);
  const [isLoadingUnits, setIsLoadingUnits] = React.useState(false);
  const form = useForm<InputType>({
    resolver: zodResolver(bulkAddRentSchema),
    defaultValues: {
      unitIds: [],
      effectiveDate: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      setIsLoadingUnits(true);
      getUnitsForProperty({ propertyId })
        .then((result) => {
          if (result.data?.success) {
            setUnits(result.data.payload);
          }
        })
        .finally(() => {
          setIsLoadingUnits(false);
        });
    } else {
      setUnits([]);
      setSelectedUnits([]);
      form.reset();
    }
  }, [open, propertyId]);

  const { execute, isPending } = useAction(bulkAddRent, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Rents added successfully");
        form.reset();
        setSelectedUnits([]);
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to add rents");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) =>
    execute({ ...values, unitIds: selectedUnits });

  const toggleAllUnits = () => {
    if (selectedUnits.length === units.length) {
      setSelectedUnits([]);
    } else {
      setSelectedUnits(units.map((u) => u.id));
    }
  };

  const toggleUnitSelection = (unitId: number) => {
    setSelectedUnits((prev) =>
      prev.includes(unitId)
        ? prev.filter((id) => id !== unitId)
        : [...prev, unitId]
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Add Rent to Multiple Units</DialogTitle>
          <DialogDescription>
            Select units and set new rent amount
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Select Units</Label>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={toggleAllUnits}
                className="h-auto py-0"
                disabled={isLoadingUnits || units.length === 0}
              >
                {selectedUnits.length === units.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
            </div>

            <div className="border rounded-md">
              <ScrollArea
                className={
                  // if greater than 3, set height to 300px
                  cn(units.length > 3 ? "h-44" : "h-auto")
                }
              >
                <div className="p-3 space-y-1.5">
                  {isLoadingUnits ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      <span className="ml-2 text-sm text-muted-foreground">
                        Loading units...
                      </span>
                    </div>
                  ) : units.length === 0 ? (
                    <div className="text-center py-8 text-sm text-muted-foreground">
                      No units found for this property
                    </div>
                  ) : (
                    units.map((unit) => {
                      const isSelected = selectedUnits.includes(unit.id);
                      return (
                        <div
                          key={unit.id}
                          className={`flex items-center gap-3 p-2.5 rounded-md border transition-colors ${
                            isSelected
                              ? "bg-accent border-accent-foreground/20"
                              : "border-border"
                          }`}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleUnitSelection(unit.id)}
                            disabled={isPending}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="font-medium">{unit.name}</span>
                              {unit.property && (
                                <span className="text-xs text-muted-foreground truncate">
                                  {unit.property.name}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              Current:{" "}
                              {unit.rentHistory.length > 0
                                ? formatCurrency(
                                    unit.rentHistory[0]?.amount || 0,
                                    "Ksh"
                                  )
                                : "N/A"}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </ScrollArea>
            </div>

            {selectedUnits.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {selectedUnits.length} unit(s) selected
              </p>
            )}
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Current active rents for selected units will automatically end on
              the effective date, and the new rent will begin.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>New Rent Amount</Label>
              <Input
                type="number"
                step="0.01"
                {...form.register("amount")}
                placeholder="0.00"
                disabled={isPending}
              />
              {form.formState.errors.amount && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.amount.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Effective Date</Label>
              <Input
                type="date"
                {...form.register("effectiveDate")}
                disabled={isPending}
              />
              {form.formState.errors.effectiveDate && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.effectiveDate.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={selectedUnits.length === 0 || isPending}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Rent to {selectedUnits.length} Unit
              {selectedUnits.length !== 1 ? "s" : ""}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}