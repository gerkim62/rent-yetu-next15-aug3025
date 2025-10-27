"use client";

import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
  CredenzaBody,
} from "@/components/credenza";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatCurrency, formatDate } from "@/lib/format";
import { zodResolver } from "@hookform/resolvers/zod";
import { differenceInMonths, isDate } from "date-fns";
import { zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { Loader2, Plus } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { bulkUpdateRent } from "../actions/bulk-update-rent";
import { getUnitsForProperty } from "../actions/get-units-for-property";
import { bulkUpdateRentSchema, createEffectiveDateSchema } from "../schemas/rent";
import { RentEntryWarningModal } from "./rent-entry-warning-modal";

type InputType = z.input<typeof bulkUpdateRentSchema>;

interface BulkUpdateRentModalProps {
  children: React.ReactNode;
  propertyId: string;
}

type UnitWithProperty = {
  id: number;
  name: string;
  property: { id: number; name: string };
  currentRent: { amount: number; validFrom: Date } | null;
  latestRent: { validFrom: Date } | null;
};

export function BulkUpdateRentModal({
  children,
  propertyId,
}: BulkUpdateRentModalProps) {
  const [open, setOpen] = React.useState(false);
  const [showWarning, setShowWarning] = React.useState(false);
  const [pendingValues, setPendingValues] = React.useState<InputType | null>(
    null
  );
  const [units, setUnits] = React.useState<UnitWithProperty[]>([]);
  const [selectedUnits, setSelectedUnits] = React.useState<number[]>([]);
  const [isLoadingUnits, setIsLoadingUnits] = React.useState(false);

  // Calculate the LATEST validFrom date from selected units (most recent rent change)
  const latestValidFrom = React.useMemo(() => {
    if (selectedUnits.length === 0) return undefined;

    const selectedUnitsData = units.filter((u) => selectedUnits.includes(u.id));

    let latestDate: Date | undefined = undefined;
    let latestUnit: UnitWithProperty | undefined = undefined;

    for (const unit of selectedUnitsData) {
      if (unit.latestRent?.validFrom) {
        const latestRentDateForThisUnit = new Date(unit.latestRent.validFrom);
        if (!latestDate || latestRentDateForThisUnit.getTime() > latestDate.getTime()) {
          latestDate = latestRentDateForThisUnit;
          latestUnit = unit;
        }
      }
    }

    if (!latestDate || !latestUnit) return undefined;

    // Return the latest (maximum) date and the unit - can't go backwards from this
    return { date: latestDate, unit: latestUnit };
  }, [units, selectedUnits]);

  // Create dynamic schema based on latest validFrom
  const bulkAddRentSchemaWithMinDate = React.useMemo(() => {
    return bulkUpdateRentSchema.extend({
      effectiveDate: createEffectiveDateSchema(latestValidFrom?.date),
    });
  }, [latestValidFrom]);

  const form = useForm<InputType>({
    resolver: zodResolver(bulkAddRentSchemaWithMinDate),
    defaultValues: {
      unitIds: [],
      effectiveDate: "",
    },
  });

  const effectiveDate = useWatch({ control: form.control, name: "effectiveDate" });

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
  }, [open, propertyId, form]);

  const { execute, isPending } = useAction(bulkUpdateRent, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Rents updated successfully");
        form.reset();
        setSelectedUnits([]);
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to update rents");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => {
    const dataToSubmit = { ...values, unitIds: selectedUnits };

    // Ensure effectiveDate is a Date
    if (!isDate(values.effectiveDate)) {
      toast.error("Invalid effective date");
      return;
    }

    // Check if we need to show warning (2+ months span)
    if (latestValidFrom) {
      const monthsDiff = differenceInMonths(
        zonedStartOfMonth(values.effectiveDate, LOCAL_TIMEZONE),
        zonedStartOfMonth(latestValidFrom.date, LOCAL_TIMEZONE)
      );

      // Only show warning if spans 2 or more months
      if (monthsDiff >= 2) {
        setPendingValues(dataToSubmit);
        setShowWarning(true);
        return;
      }
    }

    // No warning needed, submit directly
    execute(dataToSubmit);
  };

  const handleConfirmWarning = () => {
    if (pendingValues) {
      execute(pendingValues);
      setShowWarning(false);
      setPendingValues(null);
    }
  };

  const handleCancelWarning = () => {
    setShowWarning(false);
    setPendingValues(null);
  };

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
    <>
      <RentEntryWarningModal
        open={showWarning}
        onCancel={handleCancelWarning}
        onConfirm={handleConfirmWarning}
        range={{
          start: latestValidFrom?.date || new Date(),
          end:
            pendingValues?.effectiveDate && isDate(pendingValues.effectiveDate)
              ? pendingValues.effectiveDate
              : new Date(),
        }}
      />
      <Credenza open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
        <CredenzaTrigger asChild>{children}</CredenzaTrigger>
        <CredenzaContent className="max-w-2xl">
          <CredenzaHeader>
            <CredenzaTitle>Rent Changes for Multiple Units</CredenzaTitle>
            <CredenzaDescription>
              Previous months&apos; rent records will remain unchanged.
            </CredenzaDescription>
          </CredenzaHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <CredenzaBody className="space-y-3">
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

                <div className="border rounded-md max-h-40 overflow-y-auto">
                  <ScrollArea className="h-full">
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
                              className={`flex items-center gap-3 p-1 px-2.5 rounded-md border transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-accent border-accent-foreground/20"
                                  : "border-border"
                              }`}
                              onClick={() => toggleUnitSelection(unit.id)}
                            >
                              <div onClick={(e) => e.stopPropagation()}>
                                <Checkbox
                                  checked={isSelected}
                                  onCheckedChange={() =>
                                    toggleUnitSelection(unit.id)
                                  }
                                  disabled={isPending}
                                />
                              </div>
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
                                  {unit.currentRent
                                    ? formatCurrency(
                                        unit.currentRent.amount || 0,
                                        "Ksh"
                                      ) +
                                      ` since ${
                                        unit.currentRent?.validFrom
                                          ? formatDate(
                                              unit.currentRent.validFrom
                                            )
                                          : "N/A"
                                      }`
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

                {
                  <p className="text-xs text-muted-foreground">
                    {selectedUnits.length || "No"} unit
                    {selectedUnits.length !== 1 ? "s" : ""} selected
                  </p>
                }
              </div>

              {latestValidFrom && (
                <div className="rounded-md bg-muted p-3 -mt-1">
                  <p className="text-xs text-muted-foreground text-balance text-center">
                    Last rent change across selected units{" "} 
                    <span className="font-semibold text-foreground">
                      {formatDate(latestValidFrom.date)}
                    </span>
                    {" for unit "}
                    <span className="font-semibold text-foreground">
                      {latestValidFrom.unit.name}
                      {
                        // If multiple units have the same latest date, indicate that
                        (() => {
                          const matchingCount = units.filter((u) => {
                            if (!selectedUnits.includes(u.id)) return false;
                            const firstRent = u.latestRent;
                            if (!firstRent) return false;
                            return (
                              isDate(firstRent.validFrom) &&
                              firstRent.validFrom.getTime() ===
                                latestValidFrom.date.getTime()
                            );
                          }).length;
                          return matchingCount > 1
                            ? ` (and ${matchingCount - 1} other unit${
                                matchingCount - 1 !== 1 ? "s" : ""
                              })`
                            : "";
                        })()
                      }
                    </span>
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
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
                    <p className="text-xs text-destructive">
                      {form.formState.errors.amount.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label>Effective Date</Label>
                  <DatePicker
                    date={isDate(effectiveDate) ? effectiveDate : undefined}
                    onDateChange={(date) =>
                      form.setValue("effectiveDate", date, {
                        shouldValidate: true,
                      })
                    }
                    disabled={isPending}
                    placeholder="Pick a date"
                  />
                  {form.formState.errors.effectiveDate && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.effectiveDate.message}
                    </p>
                  )}
                </div>
              </div>
            </CredenzaBody>

            <CredenzaFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                className=""
                type="submit"
                disabled={selectedUnits.length === 0 || isPending}
              >
                <LoadingSwap isLoading={isPending}>
                  <span className="flex items-center">
                    <Plus className="w-4 h-4 mr-2" />
                    Save for {selectedUnits.length} Unit
                    {selectedUnits.length !== 1 ? "s" : ""}
                  </span>
                </LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </CredenzaContent>
      </Credenza>
    </>
  );
}