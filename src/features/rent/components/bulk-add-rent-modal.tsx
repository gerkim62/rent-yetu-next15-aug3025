"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AlertCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { bulkAddRent } from "../actions/bulk-add-rent";
import { bulkAddRentSchema } from "../schemas/rent";
import { getUnitsForProperty } from "../actions/get-units-for-property";
import { formatCurrency } from "@/lib/format";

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
  const form = useForm<InputType>({
    resolver: zodResolver(bulkAddRentSchema),
    defaultValues: {
      unitIds: [],
      effectiveDate: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      getUnitsForProperty({ propertyId }).then((result) => {
        if (result.data?.success) {
          setUnits(result.data.payload);
        }
      });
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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Rent to Multiple Units</DialogTitle>
          <DialogDescription>
            Select units and set new rent amount
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Select Units</Label>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={toggleAllUnits}
              >
                {selectedUnits.length === units.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6 max-h-64 overflow-y-auto space-y-2">
                {units.map((unit) => {
                  const isSelected = selectedUnits.includes(unit.id);
                  return (
                    <div
                      key={unit.id}
                      className={`flex items-center gap-3 p-3 rounded-md border ${
                        isSelected ? "bg-accent" : ""
                      }`}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleUnitSelection(unit.id)}
                        disabled={isPending}
                      />
                      <div className="flex-1 flex items-center justify-between">
                        <span className="font-medium">
                          {unit.name}
                          {unit.property && ` - ${unit.property.name}`}
                        </span>
                        {/* TODO: Show current rent */}
                        <span className="text-sm text-muted-foreground">
                          Current:{" "}
                          {unit.rentHistory.length > 0
                            ? formatCurrency(
                                unit.rentHistory[0]?.amount || 0,
                                "Ksh"
                              )
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {selectedUnits.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {selectedUnits.length} unit(s) selected
              </p>
            )}
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Current active rents for selected units will automatically end on
              the effective date, and the new rent will begin.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label>New Rent Amount</Label>
            <Input
              type="number"
              step="0.01"
              {...form.register("amount")}
              placeholder="0.00"
              disabled={isPending}
            />
            {form.formState.errors.amount && (
              <p className="text-sm text-red-600">
                {form.formState.errors.amount.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Effective Date</Label>
            <Input
              type="date"
              {...form.register("effectiveDate")}
              disabled={isPending}
            />
            <p className="text-sm text-muted-foreground">
              The date when this new rent amount becomes effective
            </p>
            {form.formState.errors.effectiveDate && (
              <p className="text-sm text-red-600">
                {form.formState.errors.effectiveDate.message}
              </p>
            )}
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
