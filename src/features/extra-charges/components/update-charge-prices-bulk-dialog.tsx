"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import {
  Credenza,
  CredenzaTrigger,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaDescription,
  CredenzaBody,
  CredenzaFooter,
  CredenzaClose,
} from "@/components/credenza";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { NumberInput } from "@/components/ui/number-input";
import { DatePicker } from "@/components/date-picker";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, AlertCircle } from "lucide-react";
import { updateChargesPriceBulk } from "../actions/update-charge-prices-bulk";
import { formatCurrency } from "@/lib/format";
import { getMinimumNextEffectiveDate, isValidEffectiveDate, formatFrequency } from "../utils";
import { ChargeFrequencyType } from "@prisma/client";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";

const schema = z.object({
  bulkAmount: z.number().positive("Bulk amount must be greater than 0"),
  effectiveDate: z.date(),
});

type FormInput = z.infer<typeof schema>;

interface UnitCharge {
  id: number; // unitExtraChargeId
  unitId: number;
  unitName: string;
  propertyName: string;
  currentAmount: number;
  latestEffectiveDate: Date;
}

interface UpdateChargesPriceBulkDialogProps {
  children: React.ReactNode;
  chargeName: string;
  frequencyType: ChargeFrequencyType;
  frequencyInterval: number | null;
  units: UnitCharge[];
}

export function UpdateChargesPriceBulkDialog({
  children,
  chargeName,
  frequencyType,
  frequencyInterval,
  units,
}: UpdateChargesPriceBulkDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedUnits, setSelectedUnits] = React.useState<Set<number>>(new Set());
  const [customAmounts, setCustomAmounts] = React.useState<Record<number, number | null>>({});

  const form = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      bulkAmount: 0,
      effectiveDate: new Date(),
    },
  });

  const { executeAsync, isPending } = useAction(updateChargesPriceBulk, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message || "Prices updated successfully");
        setOpen(false);
        form.reset();
        setSelectedUnits(new Set());
        setCustomAmounts({});
      } else {
        toast.error(data?.message || "Failed to update prices");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to update prices");
    },
  });

  const onSubmit = async (data: FormInput) => {
    const updates = Array.from(selectedUnits).map((unitExtraChargeId) => ({
      unitExtraChargeId,
      newAmount: customAmounts[unitExtraChargeId] ?? data.bulkAmount,
    }));

    await executeAsync({
      updates,
      effectiveDate: data.effectiveDate,
    });
  };

  const toggleSelectAll = () => {
    if (selectedUnits.size === units.length) {
      setSelectedUnits(new Set());
    } else {
      setSelectedUnits(new Set(units.map((u) => u.id)));
    }
  };

  const toggleUnit = (unitExtraChargeId: number) => {
    const newSet = new Set(selectedUnits);
    if (newSet.has(unitExtraChargeId)) {
      newSet.delete(unitExtraChargeId);
      // Clear custom amount when unchecking
      const newCustom = { ...customAmounts };
      delete newCustom[unitExtraChargeId];
      setCustomAmounts(newCustom);
    } else {
      newSet.add(unitExtraChargeId);
    }
    setSelectedUnits(newSet);
  };

  const updateCustomAmount = (unitExtraChargeId: number, amount: number | null) => {
    setCustomAmounts((prev) => ({
      ...prev,
      [unitExtraChargeId]: amount,
    }));
  };

  const bulkAmount = useWatch({
    control: form.control,
    name: "bulkAmount",
    defaultValue: 0,
  });

  const effectiveDate = useWatch({
    control: form.control,
    name: "effectiveDate",
    defaultValue: new Date(),
  });

  // Validate effective date for all selected units
  const dateValidation = React.useMemo(() => {
    if (selectedUnits.size === 0) {
      return { isValid: true, invalidUnits: [], errorMessage: null };
    }

    const invalidUnits = units
      .filter((u) => selectedUnits.has(u.id))
      .filter((u) => !isValidEffectiveDate(
        frequencyType,
        frequencyInterval,
        u.latestEffectiveDate,
        effectiveDate
      ))
      .map((u) => {
        const minDate = getMinimumNextEffectiveDate(
          frequencyType,
          frequencyInterval,
          u.latestEffectiveDate
        );
        return {
          unitName: u.unitName,
          minDate,
          latestEffectiveDate: u.latestEffectiveDate,
          isTooEarly: effectiveDate < minDate,
        };
      });

    // Generate helpful error message based on frequency type
    let errorMessage = null;
    if (invalidUnits.length > 0) {
      const firstInvalid = invalidUnits[0];
      if (!firstInvalid) {
        return { isValid: true, invalidUnits: [], errorMessage: null };
      }

      // Check if the issue is that the date is too early (before minimum)
      const isTooEarly = firstInvalid.isTooEarly;
      const requiredDay = firstInvalid.latestEffectiveDate.getDate();

      switch (frequencyType) {
        case "MONTH": {
          if (isTooEarly) {
            const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const minMonth = firstInvalid.minDate.getMonth();
            const minYear = firstInvalid.minDate.getFullYear();
            errorMessage = `Too early. Must be on day ${requiredDay} of ${months[minMonth]} ${minYear} or later`;
          } else {
            errorMessage = `Must be on day ${requiredDay} of the month (current prices started on day ${requiredDay})`;
          }
          break;
        }
        case "WEEK": {
          const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
          const requiredDayOfWeek = firstInvalid.latestEffectiveDate.getDay();
          const selectedDayOfWeek = effectiveDate.getDay();
          if (isTooEarly) {
            const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const minMonth = firstInvalid.minDate.getMonth();
            const minDay = firstInvalid.minDate.getDate();
            errorMessage = `Too early. Next allowed ${dayNames[requiredDayOfWeek]} is ${months[minMonth]} ${minDay}`;
          } else {
            errorMessage = `Must be on ${dayNames[requiredDayOfWeek]} (current prices started on ${dayNames[requiredDayOfWeek]}, selected date is ${dayNames[selectedDayOfWeek]})`;
          }
          break;
        }
        case "YEAR": {
          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          const requiredMonth = firstInvalid.latestEffectiveDate.getMonth();
          const requiredDayOfMonth = firstInvalid.latestEffectiveDate.getDate();
          if (isTooEarly) {
            const minYear = firstInvalid.minDate.getFullYear();
            errorMessage = `Too early. Must be ${months[requiredMonth]} ${requiredDayOfMonth}, ${minYear} or later`;
          } else {
            errorMessage = `Must be on ${months[requiredMonth]} ${requiredDayOfMonth} (current prices started on ${months[requiredMonth]} ${requiredDayOfMonth})`;
          }
          break;
        }
        case "DAY": {
          const intervalValue = frequencyInterval ?? 1;
          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          const minMonth = firstInvalid.minDate.getMonth();
          const minDay = firstInvalid.minDate.getDate();
          const minYear = firstInvalid.minDate.getFullYear();
          errorMessage = `Must be ${intervalValue} day${intervalValue > 1 ? 's' : ''} after the last price change. Earliest: ${months[minMonth]} ${minDay}, ${minYear}`;
          break;
        }
        default:
          errorMessage = "Invalid date alignment";
      }
    }

    return {
      isValid: invalidUnits.length === 0,
      invalidUnits,
      errorMessage,
    };
  }, [selectedUnits, units, frequencyType, frequencyInterval, effectiveDate]);

  // Calculate preview stats
  const selectedUnitsData = units.filter((u) => selectedUnits.has(u.id));
  const priceChanges = selectedUnitsData.map((u) => {
    const newAmount = customAmounts[u.id] ?? bulkAmount;
    return {
      unitName: u.unitName,
      oldAmount: u.currentAmount,
      newAmount,
      hasChanged: u.currentAmount !== newAmount,
    };
  });
  const hasAnyChanges = priceChanges.some((c) => c.hasChanged);

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="max-w-2xl">
        <CredenzaHeader>
          <CredenzaTitle>Update Prices - {chargeName}</CredenzaTitle>
          <CredenzaDescription>
            Update prices for multiple units at once
          </CredenzaDescription>
        </CredenzaHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CredenzaBody className="space-y-3">
              {/* Bulk Price Input */}
              <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/50 p-3">
                <FormField
                  control={form.control}
                  name="bulkAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Bulk Price</FormLabel>
                      <FormControl>
                        <NumberInput
                          placeholder="Enter amount"
                          value={field.value}
                          onChange={field.onChange}
                          min={0}
                          step={0.01}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="effectiveDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="text-xs">Effective Date</FormLabel>
                      <DatePicker
                        date={field.value}
                        onDateChange={(date) => field.onChange(date)}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Frequency Info */}
              <Alert className="py-2">
                <AlertCircle className="h-3 w-3" />
                <AlertDescription className="text-xs">
                  This is a <strong>{formatFrequency(frequencyType, frequencyInterval)}</strong> charge.
                  Price changes must align with the billing period to avoid confusion.
                </AlertDescription>
              </Alert>

              {/* Date Validation Warning */}
              {!dateValidation.isValid && selectedUnits.size > 0 && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="h-3 w-3" />
                  <AlertDescription className="text-xs space-y-1">
                    <div className="font-medium">{dateValidation.errorMessage}</div>
                    {dateValidation.invalidUnits.length > 0 && (
                      <div className="text-muted-foreground">
                        Affects {dateValidation.invalidUnits.length} unit(s): {dateValidation.invalidUnits.slice(0, 3).map(u => u.unitName).join(", ")}
                        {dateValidation.invalidUnits.length > 3 && ` and ${dateValidation.invalidUnits.length - 3} more`}
                      </div>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              {/* Unit Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="select-all"
                      checked={selectedUnits.size === units.length && units.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                    <label htmlFor="select-all" className="text-xs font-medium cursor-pointer">
                      Select All ({units.length})
                    </label>
                  </div>
                  {selectedUnits.size > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {selectedUnits.size} selected
                    </span>
                  )}
                </div>

                <ScrollArea className="h-[200px] rounded-lg border">
                  <div className="space-y-0.5 p-2">
                    {units.map((unit) => {
                      const isSelected = selectedUnits.has(unit.id);
                      const customAmount = customAmounts[unit.id];

                      return (
                        <div
                          key={unit.id}
                          className={`flex items-center gap-2 rounded-md p-1.5 transition-colors ${
                            isSelected ? "bg-accent" : "hover:bg-accent/50"
                          }`}
                        >
                          <Checkbox
                            id={`unit-${unit.id}`}
                            checked={isSelected}
                            onCheckedChange={() => toggleUnit(unit.id)}
                          />
                          <label
                            htmlFor={`unit-${unit.id}`}
                            className="flex-1 cursor-pointer text-xs"
                          >
                            <div className="font-medium">{unit.unitName}</div>
                            <div className="text-[10px] text-muted-foreground">
                              {unit.propertyName} • {formatCurrency(unit.currentAmount, "Ksh")}
                            </div>
                          </label>
                          {isSelected && (
                            <div className="flex items-center gap-1.5">
                              <NumberInput
                                placeholder="Custom"
                                value={customAmount ?? bulkAmount}
                                onChange={(val) => updateCustomAmount(unit.id, val || null)}
                                min={0}
                                step={0.01}
                                className="w-24 h-7 text-xs"
                              />
                              {customAmount !== null && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => updateCustomAmount(unit.id, null)}
                                  className="h-7 w-7 shrink-0"
                                  title="Clear custom price (use bulk price)"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>

              {/* Preview */}
              {selectedUnits.size > 0 && hasAnyChanges && (
                <div className="rounded-lg border bg-muted/30 p-2 text-xs space-y-1">
                  <div className="font-medium">Preview ({priceChanges.filter((c) => c.hasChanged).length} changes):</div>
                  <ul className="space-y-0.5 text-muted-foreground">
                    {priceChanges
                      .filter((c) => c.hasChanged)
                      .slice(0, 2)
                      .map((change, i) => (
                        <li key={i}>
                          {change.unitName}: {formatCurrency(change.oldAmount, "Ksh")} → {formatCurrency(change.newAmount, "Ksh")}
                        </li>
                      ))}
                    {priceChanges.filter((c) => c.hasChanged).length > 2 && (
                      <li className="font-medium">
                        +{priceChanges.filter((c) => c.hasChanged).length - 2} more
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </CredenzaBody>
            <CredenzaFooter>
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Cancel
                </Button>
              </CredenzaClose>
              <Button
                type="submit"
                disabled={isPending || selectedUnits.size === 0 || !hasAnyChanges || !dateValidation.isValid}
              >
                <LoadingSwap isLoading={isPending}>
                  Update {selectedUnits.size} Unit{selectedUnits.size !== 1 ? "s" : ""}
                </LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
