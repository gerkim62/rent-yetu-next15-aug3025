"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NumberInput } from "@/components/ui/number-input";
import { assignChargeToUnit } from "../actions/assign-charge-to-unit";
import { z } from "zod";
import { DatePicker } from "@/components/date-picker";

const schema = z.object({
  unitId: z.number().int().positive("Please select a unit"),
  amount: z.number().positive("Amount must be greater than 0"),
  startDate: z.date(),
});

type FormInput = z.infer<typeof schema>;

interface AssignChargeToUnitsDialogProps {
  children: React.ReactNode;
  chargeId: number;
  chargeName: string;
  availableUnits: Array<{
    id: number;
    name: string;
    propertyName: string;
    propertyLocation: string;
  }>;
}

export function AssignChargeToUnitsDialog({
  children,
  chargeId,
  chargeName,
  availableUnits,
}: AssignChargeToUnitsDialogProps) {
  const [open, setOpen] = React.useState(false);

  const form = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      unitId: 0,
      amount: 0,
      startDate: new Date(),
    },
  });

  const { executeAsync, isPending } = useAction(assignChargeToUnit, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message || "Charge assigned successfully");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to assign charge");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to assign charge");
    },
  });

  const onSubmit = async (data: FormInput) => {
    await executeAsync({
      unitId: data.unitId,
      extraChargeId: chargeId,
      amount: data.amount,
      startDate: data.startDate,
    });
  };

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Assign to Unit</CredenzaTitle>
          <CredenzaDescription>
            Add &quot;{chargeName}&quot; to another unit
          </CredenzaDescription>
        </CredenzaHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CredenzaBody className="space-y-4">
              <FormField
                control={form.control}
                name="unitId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Unit</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value, 10))}
                      value={field.value > 0 ? field.value.toString() : undefined}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose a unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableUnits.length === 0 ? (
                          <div className="px-2 py-3 text-sm text-muted-foreground">
                                        No unassigned units
                          </div>
                        ) : (
                          availableUnits.map((unit) => (
                            <SelectItem key={unit.id} value={unit.id.toString()}>
                              <div>
                                <div className="font-medium">{unit.name}</div>
                                <div className="text-xs text-muted-foreground">
                                  {unit.propertyName} @ {unit.propertyLocation}
                                </div>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (Ksh)</FormLabel>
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
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <DatePicker
                        date={field.value}
                        onDateChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CredenzaBody>
            <CredenzaFooter className="sm:mt-4">
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Cancel
                </Button>
              </CredenzaClose>
              <Button type="submit" disabled={isPending || availableUnits.length === 0}>
                <LoadingSwap isLoading={isPending}>Assign Charge</LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
