"use client";

import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { Card, CardContent } from "@/components/ui/card";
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
import { formatCurrency, formatDate } from "@/lib/format";
import { zodResolver } from "@hookform/resolvers/zod";
import { Rent } from "@prisma/client";
import { differenceInMonths, isDate } from "date-fns";
import { zonedStartOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { Plus } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { updateRent } from "../actions/update-rent";
import { updateRentSchema, createEffectiveDateSchema } from "../schemas/rent";
import { RentEntryWarningModal } from "./rent-entry-warning-modal";

type UnitWithProperty = {
  id: number;
  name: string;
  property: { id: number; name: string };
};

type UnitWithPropertyAndRent = UnitWithProperty & {
  currentRent: Pick<Rent, "amount" | "id" | "validFrom">;
  latestRent: Pick<Rent, "validFrom"> | null;
};

type InputType = z.input<typeof updateRentSchema>;

interface UpdateRentModalProps {
  children: React.ReactNode;
  unit: UnitWithPropertyAndRent;
}

export function UpdateRentModal({ children, unit }: UpdateRentModalProps) {
  const [open, setOpen] = React.useState(false);
  const [showWarning, setShowWarning] = React.useState(false);
  const [pendingValues, setPendingValues] = React.useState<InputType | null>(
    null
  );

  const addRentSchemaWithMinDate = React.useMemo(() => {
    const minDate = unit.latestRent?.validFrom ?? unit.currentRent.validFrom;
    return updateRentSchema.extend({
      effectiveDate: createEffectiveDateSchema(minDate),
    });
  }, [unit.latestRent?.validFrom, unit.currentRent.validFrom]);

  const form = useForm<InputType>({
    resolver: zodResolver(addRentSchemaWithMinDate),
    defaultValues: {
      unitId: unit.id,
    },
  });

  const effectiveDate = useWatch({ control: form.control, name: "effectiveDate" });

  const { execute, isPending } = useAction(updateRent, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Rent updated successfully");
        form.reset();
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to update rent");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => {
    const effectiveDate = values.effectiveDate;
    const previousRentDate =
      unit.latestRent?.validFrom ?? unit.currentRent.validFrom;

    // Ensure effectiveDate is a Date
    if (!isDate(effectiveDate)) {
      toast.error("Invalid effective date");
      return;
    }

    // Calculate month difference
    const monthsDiff = differenceInMonths(
      zonedStartOfMonth(effectiveDate, LOCAL_TIMEZONE),
      zonedStartOfMonth(previousRentDate, LOCAL_TIMEZONE)
    );

    // Only show warning if spans 2 or more months
    if (monthsDiff >= 2) {
      setPendingValues(values);
      setShowWarning(true);
    } else {
      console.log(
        `sending time ${
          isDate(values.effectiveDate) && values.effectiveDate.valueOf()
        }`
      );
      execute({
        ...values,
      });
    }
  };

  const handleConfirmWarning = () => {
    if (pendingValues) {
      const effectiveDate = pendingValues.effectiveDate;
      if (isDate(effectiveDate)) {
        execute({
          ...pendingValues,
        });
      }
      setShowWarning(false);
      setPendingValues(null);
    }
  };

  const handleCancelWarning = () => {
    setShowWarning(false);
    setPendingValues(null);
  };

  return (
    <>
      <RentEntryWarningModal
        open={showWarning}
        onCancel={handleCancelWarning}
        onConfirm={handleConfirmWarning}
        range={{
          start: unit.latestRent?.validFrom ?? unit.currentRent.validFrom,
          end:
            pendingValues?.effectiveDate && isDate(pendingValues.effectiveDate)
              ? pendingValues.effectiveDate
              : new Date(),
        }}
      />
      <Credenza open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
        <CredenzaTrigger asChild>{children}</CredenzaTrigger>
        <CredenzaContent>
          <CredenzaHeader>
            <CredenzaTitle>Rent Change</CredenzaTitle>
            <CredenzaDescription>{unit.name}</CredenzaDescription>
          </CredenzaHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CredenzaBody className="space-y-4">
              <Card className="bg-muted py-3">
                <CardContent className="">
                  <p className="text-sm font-medium mb-2">Current Active Rent</p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">
                      {formatCurrency(unit.currentRent.amount, "Ksh")}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Since {formatDate(unit.currentRent.validFrom)}
                    </span>
                  </div>
                  {unit.latestRent &&
                    unit.latestRent.validFrom.getTime() !==
                      unit.currentRent.validFrom.getTime() && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs text-muted-foreground">
                          Already scheduled rent change for{" "}
                          <span className="font-semibold text-foreground">
                            {formatDate(unit.latestRent.validFrom)}
                          </span>
                        </p>
                      </div>
                    )}
                </CardContent>
              </Card>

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
                    <p className="text-sm text-destructive">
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
                    <p className="text-sm text-destructive">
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
              <Button type="submit" disabled={isPending}>
                <LoadingSwap isLoading={isPending}>
                  <Plus className="w-4 h-4 mr-2" />
                  Save Change
                </LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </CredenzaContent>
      </Credenza>
    </>
  );
}