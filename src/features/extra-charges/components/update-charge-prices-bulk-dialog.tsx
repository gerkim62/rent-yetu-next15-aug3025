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
  FormDescription,
} from "@/components/ui/form";
import { NumberInput } from "@/components/ui/number-input";
import { DatePicker } from "@/components/date-picker";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { updateChargesPriceBulk } from "../actions/update-charge-prices-bulk";
import { formatCurrency } from "@/lib/format";
import { z } from "zod";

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
}

interface UpdateChargesPriceBulkDialogProps {
  children: React.ReactNode;
  chargeName: string;
  units: UnitCharge[];
}

export function UpdateChargesPriceBulkDialog({
  children,
  chargeName,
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
            <CredenzaBody className="space-y-4">
              {/* Bulk Price Input */}
              <div className="space-y-2 rounded-lg border bg-muted/50 p-3">
                <FormField
                  control={form.control}
                  name="bulkAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bulk Price (applies to all selected)</FormLabel>
                      <FormControl>
                        <NumberInput
                          placeholder="Enter bulk amount"
                          value={field.value}
                          onChange={field.onChange}
                          min={0}
                          step={0.01}
                        />
                      </FormControl>
                      <FormDescription>
                        This price will apply to all selected units unless you set a custom price below
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="effectiveDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Effective Date</FormLabel>
                      <DatePicker
                        date={field.value}
                        onDateChange={(date) => field.onChange(date)}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Unit Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="select-all"
                      checked={selectedUnits.size === units.length && units.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                    <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                      Select All ({units.length} units)
                    </label>
                  </div>
                  {selectedUnits.size > 0 && (
                    <span className="text-sm text-muted-foreground">
                      {selectedUnits.size} selected
                    </span>
                  )}
                </div>

                <ScrollArea className="h-[300px] rounded-lg border">
                  <div className="space-y-1 p-2">
                    {units.map((unit) => {
                      const isSelected = selectedUnits.has(unit.id);
                      const customAmount = customAmounts[unit.id];

                      return (
                        <div
                          key={unit.id}
                          className={`flex items-center gap-3 rounded-md p-2 transition-colors ${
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
                            className="flex-1 cursor-pointer text-sm"
                          >
                            <div className="font-medium">{unit.unitName}</div>
                            <div className="text-xs text-muted-foreground">
                              {unit.propertyName} • Current: {formatCurrency(unit.currentAmount, "Ksh")}
                            </div>
                          </label>
                          {isSelected && (
                            <div className="flex items-center gap-2">
                              <NumberInput
                                placeholder="Custom"
                                value={customAmount ?? 0}
                                onChange={(val) => updateCustomAmount(unit.id, val || null)}
                                min={0}
                                step={0.01}
                                className="w-28 h-8"
                              />
                              {customAmount !== null && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateCustomAmount(unit.id, null)}
                                  className="h-8 px-2 text-xs"
                                >
                                  Use Bulk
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
              {selectedUnits.size > 0 && (
                <div className="rounded-lg border bg-muted/30 p-3 text-sm space-y-1">
                  <div className="font-medium">Preview Changes:</div>
                  {priceChanges.filter((c) => c.hasChanged).length > 0 ? (
                    <ul className="space-y-1 text-muted-foreground">
                      {priceChanges
                        .filter((c) => c.hasChanged)
                        .slice(0, 3)
                        .map((change, i) => (
                          <li key={i}>
                            {change.unitName}: {formatCurrency(change.oldAmount, "Ksh")} →{" "}
                            {formatCurrency(change.newAmount, "Ksh")}
                          </li>
                        ))}
                      {priceChanges.filter((c) => c.hasChanged).length > 3 && (
                        <li>
                          ...and {priceChanges.filter((c) => c.hasChanged).length - 3} more
                        </li>
                      )}
                    </ul>
                  ) : (
                    <div className="text-muted-foreground">No price changes detected</div>
                  )}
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
                disabled={isPending || selectedUnits.size === 0 || !hasAnyChanges}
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
